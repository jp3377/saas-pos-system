const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Business = require('../models/Business');
const StockLog = require('../models/StockLog');
const auth = require('../middleware/auth');

async function nextBillNo(businessId, slug) {
  const business = await Business.findByIdAndUpdate(businessId, { $inc: { billCounter: 1 } }, { new: true });
  const yymmdd = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const prefix = (slug || 'BIZ').slice(0, 3).toUpperCase();
  return `${prefix}${yymmdd}${String(business.billCounter).padStart(4, '0')}`;
}

// Deduct stock for items that track it. Throws (hard block) if insufficient stock.
async function deductStock(businessId, items, ctx = {}) {
  for (const item of items) {
    if (!item.productId) continue;
    const product = await Product.findOne({ _id: item.productId, businessId });
    if (!product || !product.trackStock) continue;
    if (product.stock < item.qty) {
      const err = new Error(`Not enough stock for "${product.name}" — only ${product.stock} left`);
      err.status = 400;
      throw err;
    }
    product.stock -= item.qty;
    await product.save();
    await StockLog.create({
      businessId, productId: product._id, change: -item.qty,
      reason: ctx.reason || 'sale', userId: ctx.userId || null, orderId: ctx.orderId || null,
      resultingStock: product.stock,
    });
  }
}

// Restore stock (used on cancel / edit-replace)
async function restoreStock(businessId, items, ctx = {}) {
  for (const item of items) {
    if (!item.productId) continue;
    const product = await Product.findOne({ _id: item.productId, businessId });
    if (!product || !product.trackStock) continue;
    product.stock += item.qty;
    await product.save();
    await StockLog.create({
      businessId, productId: product._id, change: item.qty,
      reason: ctx.reason || 'cancel', userId: ctx.userId || null, orderId: ctx.orderId || null,
      resultingStock: product.stock,
    });
  }
}

// POST /api/orders — place new order.
// Attribution (createdBy) is ALWAYS the logged-in user — never taken from req.body.
// This is intentional: a staff member cannot attribute a sale to someone else.
router.post('/', auth, async (req, res) => {
  try {
    const { items, gstEnabled, gstRate, note, paymentMethod, customerId } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item' });
    }

    const orderId = new (require('mongoose').Types.ObjectId)();
    await deductStock(req.businessId, items, { reason: 'sale', userId: req.user.userId, orderId });

    const calcSubtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const calcGst = gstEnabled ? Math.round(calcSubtotal * gstRate) / 100 : 0;
    const calcTotal = calcSubtotal + calcGst;

    const business = await Business.findById(req.businessId);
    const billNo = await nextBillNo(req.businessId, business.slug);

    const order = await Order.create({
      _id: orderId,
      businessId: req.businessId,
      billNo,
      items: items.map(i => ({ productId: i.productId, name: i.name, emoji: i.emoji, price: i.price, qty: i.qty, total: i.price * i.qty })),
      subtotal: calcSubtotal,
      gstEnabled: !!gstEnabled,
      gstRate: gstRate || 0,
      gst: calcGst,
      total: calcTotal,
      note: note || '',
      paymentMethod: paymentMethod === 'online' ? 'online' : 'cash',
      customerId: customerId || null,
      createdBy: req.user.userId, // ← always the logged-in user, no exceptions
      date: new Date().toISOString().split('T')[0],
    });
    res.status(201).json({ success: true, data: order });
  } catch (err) {
    res.status(err.status || 400).json({ success: false, message: err.message });
  }
});

// GET /api/orders/summary — MUST be before /:id
router.get('/summary', auth, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - Number(days));
    const sinceDate = since.toISOString().split('T')[0];
    const summary = await Order.aggregate([
      { $match: { businessId: req.user.businessId, date: { $gte: sinceDate }, status: { $ne: 'cancelled' } } },
      { $group: { _id: '$date', totalRevenue: { $sum: '$total' }, totalOrders: { $sum: 1 } } },
      { $sort: { _id: -1 } },
    ]);
    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/by-staff — revenue attributed per logged-in user, for the dashboard
router.get('/by-staff', auth, async (req, res) => {
  try {
    const { from, to } = req.query;
    const match = { businessId: req.user.businessId, status: { $ne: 'cancelled' } };
    if (from || to) {
      match.date = {};
      if (from) match.date.$gte = from;
      if (to) match.date.$lte = to;
    }
    const rows = await Order.aggregate([
      { $match: match },
      { $group: { _id: { createdBy: '$createdBy', paymentMethod: '$paymentMethod' }, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders/today — MUST be before /:id
router.get('/today', auth, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const orders = await Order.find({ businessId: req.businessId, date: today, status: { $ne: 'cancelled' } });
    const revenue = orders.reduce((s, o) => s + o.total, 0);
    const itemsCount = orders.reduce((s, o) => s + o.items.reduce((ss, i) => ss + i.qty, 0), 0);
    res.json({ success: true, data: { date: today, orders: orders.length, revenue, items: itemsCount } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/orders — list with filters
router.get('/', auth, async (req, res) => {
  try {
    const { date, from, to, page = 1, limit = 50, month } = req.query;
    const filter = { businessId: req.businessId, status: { $ne: 'cancelled' } };
    if (date) filter.date = date;
    else if (month) filter.date = { $gte: `${month}-01`, $lte: `${month}-31` };
    else if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = from;
      if (to) filter.date.$lte = to;
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter).populate('createdBy', 'name emoji color').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Order.countDocuments(filter),
    ]);
    res.json({ success: true, data: orders, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/orders/:id — edit order (reconciles stock: restore old items, deduct new items)
// Attribution never changes on edit — the sale stays credited to whoever originally placed it.
router.put('/:id', auth, async (req, res) => {
  try {
    const { items, note, paymentMethod } = req.body;
    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must have at least one item' });
    }
    const order = await Order.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status === 'cancelled') return res.status(400).json({ success: false, message: 'Cannot edit a cancelled order' });

    await restoreStock(req.businessId, order.items, { reason: 'edit', userId: req.user.userId, orderId: order._id });
    try {
      await deductStock(req.businessId, items, { reason: 'edit', userId: req.user.userId, orderId: order._id });
    } catch (stockErr) {
      await deductStock(req.businessId, order.items, { reason: 'edit', userId: req.user.userId, orderId: order._id }).catch(() => {}); // roll back the restore
      throw stockErr;
    }

    const calcSubtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const calcGst = order.gstEnabled ? Math.round(calcSubtotal * order.gstRate) / 100 : 0;

    order.items = items.map(i => ({ productId: i.productId, name: i.name, emoji: i.emoji, price: i.price, qty: i.qty, total: i.price * i.qty }));
    order.subtotal = calcSubtotal;
    order.gst = calcGst;
    order.total = calcSubtotal + calcGst;
    order.note = note || '';
    if (paymentMethod === 'cash' || paymentMethod === 'online') order.paymentMethod = paymentMethod;
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(err.status || 400).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, businessId: req.businessId }).populate('createdBy', 'name emoji color');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/orders/:id/cancel — restores stock
router.patch('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status !== 'cancelled') {
      await restoreStock(req.businessId, order.items, { reason: 'cancel', userId: req.user.userId, orderId: order._id });
      order.status = 'cancelled';
      await order.save();
    }
    res.json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
