const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    productId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    change:     { type: Number, required: true }, // positive = added, negative = removed
    reason:     { type: String, enum: ['sale', 'cancel', 'restock', 'adjustment', 'edit'], required: true },
    note:       { type: String, default: '' },
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    orderId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    resultingStock: { type: Number, required: true }, // stock level right after this change, for a clean audit trail
  },
  { timestamps: true }
);

stockLogSchema.index({ businessId: 1, productId: 1, createdAt: -1 });

module.exports = mongoose.model('StockLog', stockLogSchema);
