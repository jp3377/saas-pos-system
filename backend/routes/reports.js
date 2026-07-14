const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Expense = require('../models/Expense');
const User = require('../models/User');
const auth = require('../middleware/auth');

const dateFilter = (from, to) => {
  const f = {};
  if (from) f.$gte = from;
  if (to) f.$lte = to;
  return Object.keys(f).length ? f : undefined;
};

const toCsv = (rows, headers) => {
  const escape = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(','), ...rows.map(r => headers.map(h => escape(r[h])).join(','))].join('\n');
};

// GET /api/reports/sales?from=&to=
router.get('/sales', auth, async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { businessId: req.businessId, status: { $ne: 'cancelled' } };
    const df = dateFilter(from, to);
    if (df) filter.date = df;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
    const cashRevenue = orders.filter(o => o.paymentMethod === 'cash').reduce((s, o) => s + o.total, 0);
    const onlineRevenue = orders.filter(o => o.paymentMethod === 'online').reduce((s, o) => s + o.total, 0);

    const byDate = orders.reduce((acc, o) => {
      acc[o.date] = (acc[o.date] || 0) + o.total;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        totalOrders: orders.length,
        totalRevenue, cashRevenue, onlineRevenue,
        byDate,
        orders: orders.map(o => ({ billNo: o.billNo, date: o.date, total: o.total, paymentMethod: o.paymentMethod, status: o.status })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/inventory — current stock snapshot + stock value
router.get('/inventory', auth, async (req, res) => {
  try {
    const products = await Product.find({ businessId: req.businessId, active: true });
    const tracked = products.filter(p => p.trackStock);
    const stockValueAtCost = tracked.reduce((s, p) => s + p.stock * p.costPrice, 0);
    const stockValueAtPrice = tracked.reduce((s, p) => s + p.stock * p.price, 0);
    const lowStock = tracked.filter(p => p.stock <= p.lowStockThreshold);
    const outOfStock = tracked.filter(p => p.stock === 0);

    res.json({
      success: true,
      data: {
        totalProducts: products.length,
        trackedProducts: tracked.length,
        stockValueAtCost, stockValueAtPrice,
        lowStockCount: lowStock.length,
        outOfStockCount: outOfStock.length,
        products: products.map(p => ({
          name: p.name, category: p.category, sku: p.sku, stock: p.stock,
          trackStock: p.trackStock, lowStockThreshold: p.lowStockThreshold,
          price: p.price, costPrice: p.costPrice,
        })),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/products?from=&to= — best/worst sellers, revenue per product
router.get('/products', auth, async (req, res) => {
  try {
    const { from, to } = req.query;
    const match = { businessId: req.user.businessId, status: { $ne: 'cancelled' } };
    const df = dateFilter(from, to);
    if (df) match.date = df;

    const rows = await Order.aggregate([
      { $match: match },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', qtySold: { $sum: '$items.qty' }, revenue: { $sum: '$items.total' } } },
      { $sort: { revenue: -1 } },
    ]);
    res.json({ success: true, data: rows.map(r => ({ name: r._id, qtySold: r.qtySold, revenue: r.revenue })) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/staff?from=&to= — revenue attributed per logged-in user
router.get('/staff', auth, async (req, res) => {
  try {
    const { from, to } = req.query;
    const match = { businessId: req.user.businessId, status: { $ne: 'cancelled' } };
    const df = dateFilter(from, to);
    if (df) match.date = df;

    const rows = await Order.aggregate([
      { $match: match },
      { $group: { _id: '$createdBy', totalRevenue: { $sum: '$total' }, orderCount: { $sum: 1 } } },
      { $sort: { totalRevenue: -1 } },
    ]);
    const users = await User.find({ businessId: req.businessId }, 'name emoji color role');
    const userMap = Object.fromEntries(users.map(u => [u._id.toString(), u]));
    res.json({
      success: true,
      data: rows.map(r => ({
        userId: r._id,
        name: userMap[r._id?.toString()]?.name || 'Unknown',
        emoji: userMap[r._id?.toString()]?.emoji || '👤',
        totalRevenue: r.totalRevenue,
        orderCount: r.orderCount,
      })),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/expenses?from=&to=
router.get('/expenses', auth, async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { businessId: req.businessId };
    const df = dateFilter(from, to);
    if (df) filter.date = df;

    const expenses = await Expense.find(filter).populate('userId', 'name emoji');
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const byCategory = expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
    res.json({ success: true, data: { total, byCategory, expenses } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/profit?from=&to= — revenue - COGS - expenses
router.get('/profit', auth, async (req, res) => {
  try {
    const { from, to } = req.query;
    const orderFilter = { businessId: req.businessId, status: { $ne: 'cancelled' } };
    const expenseFilter = { businessId: req.businessId };
    const df = dateFilter(from, to);
    if (df) { orderFilter.date = df; expenseFilter.date = df; }

    const [orders, expenses] = await Promise.all([
      Order.find(orderFilter),
      Expense.find(expenseFilter),
    ]);

    // Cost of goods sold — look up each product's costPrice at today's rate (simplification: no historical cost tracking yet)
    const productIds = [...new Set(orders.flatMap(o => o.items.map(i => i.productId?.toString()).filter(Boolean)))];
    const products = await Product.find({ _id: { $in: productIds } }, 'costPrice');
    const costMap = Object.fromEntries(products.map(p => [p._id.toString(), p.costPrice]));

    const revenue = orders.reduce((s, o) => s + o.total, 0);
    const cogs = orders.reduce((s, o) => s + o.items.reduce((ss, i) => {
      const cost = i.productId ? (costMap[i.productId.toString()] || 0) : 0;
      return ss + cost * i.qty;
    }, 0), 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const grossProfit = revenue - cogs;
    const netProfit = grossProfit - totalExpenses;

    res.json({ success: true, data: { revenue, cogs, grossProfit, totalExpenses, netProfit } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reports/export/:type — CSV export for any report type
router.get('/export/:type', auth, async (req, res) => {
  try {
    const { type } = req.params;
    const { from, to } = req.query;
    let csv, filename;

    if (type === 'sales') {
      const filter = { businessId: req.businessId, status: { $ne: 'cancelled' } };
      const df = dateFilter(from, to);
      if (df) filter.date = df;
      const orders = await Order.find(filter).sort({ date: -1 });
      csv = toCsv(orders.map(o => ({ billNo: o.billNo, date: o.date, paymentMethod: o.paymentMethod, subtotal: o.subtotal, gst: o.gst, total: o.total, status: o.status })),
        ['billNo', 'date', 'paymentMethod', 'subtotal', 'gst', 'total', 'status']);
      filename = 'sales-report.csv';
    } else if (type === 'inventory') {
      const products = await Product.find({ businessId: req.businessId, active: true });
      csv = toCsv(products.map(p => ({ name: p.name, category: p.category, sku: p.sku, stock: p.stock, price: p.price, costPrice: p.costPrice })),
        ['name', 'category', 'sku', 'stock', 'price', 'costPrice']);
      filename = 'inventory-report.csv';
    } else if (type === 'expenses') {
      const filter = { businessId: req.businessId };
      const df = dateFilter(from, to);
      if (df) filter.date = df;
      const expenses = await Expense.find(filter);
      csv = toCsv(expenses.map(e => ({ date: e.date, title: e.title, category: e.category, amount: e.amount, note: e.note })),
        ['date', 'title', 'category', 'amount', 'note']);
      filename = 'expenses-report.csv';
    } else {
      return res.status(400).json({ success: false, message: 'Unknown report type. Use: sales, inventory, expenses' });
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
