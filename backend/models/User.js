const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    businessId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    name:         { type: String, required: true, trim: true },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ['owner', 'manager', 'staff'], default: 'owner' }, // staff = cashier
    active:       { type: Boolean, default: true },

    // Display / payment-attribution — every logged-in user can receive & be credited for sales
    emoji: { type: String, default: '👤' },
    color: { type: String, default: '#c17f3c' },
    upiId: { type: String, default: '' }, // optional — shown as this user's own QR when they take online payments
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
