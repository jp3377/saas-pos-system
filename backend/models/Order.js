const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name:      { type: String, required: true },
    emoji:     { type: String, default: '📦' },
    price:     { type: Number, required: true },
    qty:       { type: Number, required: true, min: 1 },
    total:     { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    businessId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    billNo:        { type: String, required: true },
    items:         [orderItemSchema],
    subtotal:      { type: Number, required: true },
    gstEnabled:    { type: Boolean, default: false },
    gstRate:       { type: Number, default: 0 },
    gst:           { type: Number, default: 0 },
    total:         { type: Number, required: true },
    note:          { type: String, default: '' },
    status:        { type: String, enum: ['completed', 'cancelled', 'refunded'], default: 'completed' },
    date:          { type: String }, // YYYY-MM-DD

    paymentMethod: { type: String, enum: ['cash', 'online'], default: 'cash' },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },

    // Attribution is ALWAYS the logged-in user who placed the sale — never client-supplied.
    // See routes/orders.js: this is set server-side from req.user.userId, not from req.body.
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

orderSchema.index({ businessId: 1, billNo: 1 }, { unique: true });
orderSchema.index({ businessId: 1, date: 1 });
orderSchema.index({ businessId: 1, createdAt: -1 });
orderSchema.index({ businessId: 1, createdBy: 1 });

module.exports = mongoose.model('Order', orderSchema);
