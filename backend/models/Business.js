const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    slug:        { type: String, required: true, unique: true, index: true },
    address:     { type: String, default: '' },
    phone:       { type: String, default: '' },
    tagline:     { type: String, default: '' },
    currency:    { type: String, default: '₹' },

    gstEnabled:  { type: Boolean, default: false },
    gstRate:     { type: Number, default: 0 },
    paperWidth:  { type: String, enum: ['58mm', '80mm'], default: '58mm' },

    // Configurable per business — no more hardcoded gola categories
    productCategories: { type: [String], default: ['General'] },
    expenseCategories: { type: [String], default: ['Inventory', 'Utilities', 'Rent', 'Salaries', 'Other'] },

    // Running counter for human-friendly bill numbers, scoped to this business
    billCounter: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Business', businessSchema);
