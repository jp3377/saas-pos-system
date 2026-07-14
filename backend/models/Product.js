const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    name:       { type: String, required: true, trim: true },
    price:      { type: Number, required: true, min: 0 },       // selling price
    costPrice:  { type: Number, default: 0, min: 0 },            // purchase price — used for profit reports
    category:   { type: String, required: true, default: 'General' },
    emoji:      { type: String, default: '📦' },
    active:     { type: Boolean, default: true },
    sortOrder:  { type: Number, default: 0 },

    sku:      { type: String, default: '', trim: true },
    barcode:  { type: String, default: '', trim: true },
    unit:     { type: String, default: 'pc' }, // pc, kg, l, box, etc — free text, business decides
    supplier: { type: String, default: '' },

    // ── Inventory ──
    trackStock:        { type: Boolean, default: false },
    stock:              { type: Number, default: 0 },
    lowStockThreshold:  { type: Number, default: 5 },
  },
  { timestamps: true }
);

productSchema.index({ businessId: 1, category: 1, active: 1 });
productSchema.index({ businessId: 1, sku: 1 });
productSchema.index({ businessId: 1, barcode: 1 });

module.exports = mongoose.model('Product', productSchema);
