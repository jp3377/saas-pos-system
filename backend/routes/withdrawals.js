const router = require('express').Router();
const Withdrawal = require('../models/Withdrawal');
const User = require('../models/User');
const auth = require('../middleware/auth');

const todayStr = () => new Date().toISOString().split('T')[0];

// GET /api/withdrawals
router.get('/', auth, async (req, res) => {
  try {
    const { month, from, to } = req.query;
    const filter = { businessId: req.businessId };
    if (month) filter.date = { $gte: `${month}-01`, $lte: `${month}-31` };
    else if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }
    const list = await Withdrawal.find(filter).populate('userId', 'name emoji color').sort({ date: -1, createdAt: -1 });
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/withdrawals/summary?month=YYYY-MM
router.get('/summary', auth, async (req, res) => {
  try {
    const { month } = req.query;
    const from = month ? `${month}-01` : '2000-01-01';
    const to = month ? `${month}-31` : '2099-12-31';
    const list = await Withdrawal.find({ businessId: req.businessId, date: { $gte: from, $lte: to } });

    const total = list.reduce((s, w) => s + w.amount, 0);
    const byUser = list.reduce((acc, w) => {
      const key = w.userId.toString();
      acc[key] = (acc[key] || 0) + w.amount;
      return acc;
    }, {});

    res.json({ success: true, data: { total, byUser, list } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/withdrawals
router.post('/', auth, async (req, res) => {
  try {
    const { userId, amount, note, date } = req.body;
    if (!userId || amount === undefined || amount === null) {
      return res.status(400).json({ success: false, message: 'Staff member and amount are required' });
    }
    const belongs = await User.exists({ _id: userId, businessId: req.businessId });
    if (!belongs) return res.status(400).json({ success: false, message: 'Invalid staff member for this business' });
    const w = await Withdrawal.create({ businessId: req.businessId, userId, amount: Number(amount), note: note || '', date: date || todayStr() });
    res.status(201).json({ success: true, data: w });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// DELETE /api/withdrawals/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const w = await Withdrawal.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!w) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
