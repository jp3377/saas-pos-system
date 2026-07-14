const mongoose = require('mongoose');

const withdrawalSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount:     { type: Number, required: true }, // can be negative (cash returned)
    note:       { type: String, default: '' },
    date:       { type: String, required: true }, // YYYY-MM-DD
  },
  { timestamps: true }
);

withdrawalSchema.index({ businessId: 1, date: 1 });

module.exports = mongoose.model('Withdrawal', withdrawalSchema);
