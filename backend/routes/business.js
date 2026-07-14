const router = require('express').Router();
const Business = require('../models/Business');
const auth = require('../middleware/auth');
const ownerOnly = require('../middleware/ownerOnly');

// GET /api/business — current business's settings
router.get('/', auth, async (req, res) => {
  try {
    const business = await Business.findById(req.businessId);
    if (!business) return res.status(404).json({ success: false, message: 'Business not found' });
    res.json({ success: true, data: business });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/business — update settings (owner only)
router.put('/', auth, ownerOnly, async (req, res) => {
  try {
    const allowed = [
      'name', 'address', 'phone', 'tagline', 'currency',
      'gstEnabled', 'gstRate', 'paperWidth',
      'productCategories', 'expenseCategories',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    const business = await Business.findByIdAndUpdate(req.businessId, { $set: updates }, { new: true, runValidators: true });
    res.json({ success: true, data: business });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
