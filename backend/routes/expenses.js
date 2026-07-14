const router = require('express').Router();
const Expense = require('../models/Expense');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');

// GET /api/expenses
router.get('/', auth, async (req, res) => {
  try {
    const { from, to, month } = req.query;
    const filter = { businessId: req.businessId };
    if (month) filter.date = { $gte: `${month}-01`, $lte: `${month}-31` };
    else if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }
    const expenses = await Expense.find(filter).populate('userId', 'name emoji color').sort({ date: -1, createdAt: -1 });
    res.json({ success: true, data: expenses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/expenses
router.post('/', auth, async (req, res) => {
  try {
    const { title, amount, category, note, date, userId } = req.body;
    if (!title || !amount || !date || !category) {
      return res.status(400).json({ success: false, message: 'Title, amount, date and category are required' });
    }
    if (userId) {
      const belongs = await User.exists({ _id: userId, businessId: req.businessId });
      if (!belongs) return res.status(400).json({ success: false, message: 'Invalid staff member for this business' });
    }
    const expense = await Expense.create({ businessId: req.businessId, title, amount, category, note, date, userId: userId || null });
    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/expenses/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, data: expense });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/expenses/summary — income vs expense vs profit for a month
router.get('/summary', auth, async (req, res) => {
  try {
    const { month } = req.query;
    const from = month ? `${month}-01` : new Date().toISOString().slice(0, 7) + '-01';
    const to = month ? `${month}-31` : new Date().toISOString().slice(0, 7) + '-31';

    const [expenses, orders] = await Promise.all([
      Expense.find({ businessId: req.businessId, date: { $gte: from, $lte: to } }),
      Order.find({ businessId: req.businessId, date: { $gte: from, $lte: to }, status: { $ne: 'cancelled' } }),
    ]);

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalIncome = orders.reduce((s, o) => s + o.total, 0);

    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});

    const byUser = expenses.reduce((acc, e) => {
      const key = e.userId ? e.userId.toString() : 'unassigned';
      acc[key] = (acc[key] || 0) + e.amount;
      return acc;
    }, {});

    res.json({
      success: true,
      data: { totalIncome, totalExpenses, totalProfit: totalIncome - totalExpenses, totalOrders: orders.length, byCategory, byUser },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
