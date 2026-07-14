const router = require('express').Router();
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const auth = require('../middleware/auth');

// GET /api/products — all products for this business (POS + management both use this)
router.get('/', auth, async (req, res) => {
  try {
    const { category, all } = req.query;
    const filter = { businessId: req.businessId };
    if (all !== 'true') filter.active = true;
    if (category && category !== 'All') filter.category = category;
    const products = await Product.find(filter).sort({ category: 1, sortOrder: 1, name: 1 });
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/low-stock
router.get('/low-stock', auth, async (req, res) => {
  try {
    const products = await Product.find({
      businessId: req.businessId,
      trackStock: true,
      active: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    }).sort({ stock: 1 });
    res.json({ success: true, data: products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/export — CSV export of the full catalog
router.get('/export', auth, async (req, res) => {
  try {
    const products = await Product.find({ businessId: req.businessId }).sort({ category: 1, name: 1 });
    const headers = ['name', 'category', 'price', 'costPrice', 'sku', 'barcode', 'unit', 'supplier', 'trackStock', 'stock', 'lowStockThreshold', 'active'];
    const escape = (v) => {
      const s = String(v ?? '');
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = products.map(p => headers.map(h => escape(p[h])).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/products/import — body: { csv: "..." }
// Matches existing products by SKU (if provided and non-empty) and updates them; otherwise creates new products.
router.post('/import', auth, async (req, res) => {
  try {
    const { csv } = req.body;
    if (!csv || typeof csv !== 'string') return res.status(400).json({ success: false, message: 'CSV text is required' });

    const parseCsvLine = (line) => {
      const out = [];
      let cur = '', inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (inQuotes) {
          if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
          else if (c === '"') inQuotes = false;
          else cur += c;
        } else {
          if (c === '"') inQuotes = true;
          else if (c === ',') { out.push(cur); cur = ''; }
          else cur += c;
        }
      }
      out.push(cur);
      return out;
    };

    const lines = csv.split(/\r?\n/).filter(l => l.trim().length);
    if (lines.length < 2) return res.status(400).json({ success: false, message: 'CSV has no data rows' });
    const headers = parseCsvLine(lines[0]).map(h => h.trim());

    let created = 0, updated = 0;
    const errors = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = parseCsvLine(lines[i]);
      const row = {};
      headers.forEach((h, idx) => { row[h] = cols[idx]; });

      if (!row.name || row.price === undefined) {
        errors.push(`Row ${i + 1}: missing name or price`);
        continue;
      }
      const doc = {
        businessId: req.businessId,
        name: row.name,
        category: row.category || 'General',
        price: Number(row.price) || 0,
        costPrice: Number(row.costPrice) || 0,
        sku: row.sku || '',
        barcode: row.barcode || '',
        unit: row.unit || 'pc',
        supplier: row.supplier || '',
        trackStock: String(row.trackStock).toLowerCase() === 'true',
        lowStockThreshold: Number(row.lowStockThreshold) || 5,
        active: row.active === undefined ? true : String(row.active).toLowerCase() !== 'false',
      };

      let existing = null;
      if (row.sku) existing = await Product.findOne({ businessId: req.businessId, sku: row.sku });

      if (existing) {
        // stock changes on import go through the same logged path as any manual adjustment
        const before = existing.stock;
        Object.assign(existing, doc);
        if (doc.trackStock && row.stock !== undefined) existing.stock = Math.max(0, Number(row.stock) || 0);
        await existing.save();
        if (existing.trackStock && existing.stock !== before) {
          await StockLog.create({
            businessId: req.businessId, productId: existing._id, change: existing.stock - before,
            reason: 'adjustment', note: 'CSV import', userId: req.user.userId, resultingStock: existing.stock,
          });
        }
        updated++;
      } else {
        doc.stock = doc.trackStock ? (Number(row.stock) || 0) : 0;
        const product = await Product.create(doc);
        if (product.trackStock && product.stock > 0) {
          await StockLog.create({
            businessId: req.businessId, productId: product._id, change: product.stock,
            reason: 'restock', note: 'CSV import', userId: req.user.userId, resultingStock: product.stock,
          });
        }
        created++;
      }
    }

    res.json({ success: true, data: { created, updated, errors } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id/stock-history
router.get('/:id/stock-history', auth, async (req, res) => {
  try {
    const logs = await StockLog.find({ productId: req.params.id, businessId: req.businessId })
      .populate('userId', 'name emoji')
      .sort({ createdAt: -1 })
      .limit(200);
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/products — create
router.post('/', auth, async (req, res) => {
  try {
    const { name, price, costPrice, category, emoji, active, sku, barcode, unit, supplier, trackStock, stock, lowStockThreshold } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    }
    const product = await Product.create({
      businessId: req.businessId,
      name, price, costPrice, category, emoji, active,
      sku, barcode, unit, supplier,
      trackStock: !!trackStock,
      stock: trackStock ? Number(stock) || 0 : 0,
      lowStockThreshold: lowStockThreshold ?? 5,
    });
    if (product.trackStock && product.stock > 0) {
      await StockLog.create({
        businessId: req.businessId, productId: product._id, change: product.stock,
        reason: 'restock', note: 'Initial stock', userId: req.user.userId, resultingStock: product.stock,
      });
    }
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/products/:id — full update (does not touch stock — use /stock endpoint for that)
router.put('/:id', auth, async (req, res) => {
  try {
    const { stock, ...rest } = req.body; // stock changes must go through /:id/stock so they're logged
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { $set: rest },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PATCH /api/products/:id/toggle
router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.active = !product.active;
    await product.save();
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/products/:id/stock — manual stock adjustment (restock, correction) — logged
router.patch('/:id/stock', auth, async (req, res) => {
  try {
    const { delta, set, note } = req.body;
    const product = await Product.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    if (!product.trackStock) return res.status(400).json({ success: false, message: 'Stock tracking is not enabled for this product' });

    const before = product.stock;
    if (set !== undefined) product.stock = Math.max(0, Number(set));
    else if (delta !== undefined) product.stock = Math.max(0, product.stock + Number(delta));
    else return res.status(400).json({ success: false, message: 'Provide either delta or set' });

    await product.save();
    await StockLog.create({
      businessId: req.businessId, productId: product._id, change: product.stock - before,
      reason: 'adjustment', note: note || '', userId: req.user.userId, resultingStock: product.stock,
    });
    res.json({ success: true, data: product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, businessId: req.businessId });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
