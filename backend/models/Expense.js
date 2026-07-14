const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    title:      { type: String, required: true },
    amount:     { type: Number, required: true, min: 0 },
    category:   { type: String, required: true },
    note:       { type: String, default: '' },
    date:       { type: String, required: true }, // YYYY-MM-DD
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // who paid — picked manually, since the person logging the expense may not be the one who paid
  },
  { timestamps: true }
);

expenseSchema.index({ businessId: 1, date: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
