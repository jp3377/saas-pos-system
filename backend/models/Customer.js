const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    name:       { type: String, required: true, trim: true },
    phone:      { type: String, default: '', trim: true },
    email:      { type: String, default: '', trim: true, lowercase: true },
    note:       { type: String, default: '' },
    loyaltyPoints: { type: Number, default: 0 }, // tracked but not yet redeemable — UI surfaces this as informational for now
    active:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

customerSchema.index({ businessId: 1, phone: 1 });
customerSchema.index({ businessId: 1, name: 1 });

module.exports = mongoose.model('Customer', customerSchema);
