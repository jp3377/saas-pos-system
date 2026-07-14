const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');
const ownerOnly = require('../middleware/ownerOnly');

const SAFE_FIELDS = '-passwordHash';

// GET /api/users — list everyone in this business (used for expense/withdrawal "who paid" pickers, team view)
router.get('/', auth, async (req, res) => {
  try {
    const { all } = req.query;
    const filter = { businessId: req.businessId };
    if (all !== 'true') filter.active = true;
    const users = await User.find(filter, SAFE_FIELDS).sort({ role: 1, name: 1 });
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id — update a staff member's profile (owner only, or the user themself for their own emoji/color/upiId)
router.put('/:id', auth, async (req, res) => {
  try {
    const target = await User.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    const isSelf = req.user.userId === req.params.id;
    if (!isSelf && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'You can only edit your own profile' });
    }

    // Only the owner can change role/active status; anyone can edit their own display fields
    const ownerOnlyFields = ['role', 'active', 'name'];
    const selfFields = ['emoji', 'color', 'upiId'];
    for (const key of selfFields) if (req.body[key] !== undefined) target[key] = req.body[key];
    if (req.user.role === 'owner') {
      for (const key of ownerOnlyFields) if (req.body[key] !== undefined) target[key] = req.body[key];
    }
    await target.save();
    const safe = target.toObject();
    delete safe.passwordHash;
    res.json({ success: true, data: safe });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// PUT /api/users/:id/password — owner resets anyone's password; a user can also change their own
router.put('/:id/password', auth, async (req, res) => {
  try {
    const isSelf = req.user.userId === req.params.id;
    if (!isSelf && req.user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'You can only change your own password' });
    }
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    const target = await User.findOne({ _id: req.params.id, businessId: req.businessId });
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    target.passwordHash = await bcrypt.hash(password, 10);
    await target.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/users/:id — deactivate (never hard-delete — preserves order/expense history)
router.delete('/:id', auth, ownerOnly, async (req, res) => {
  try {
    if (req.params.id === req.user.userId) {
      return res.status(400).json({ success: false, message: "You can't deactivate your own account" });
    }
    const target = await User.findOneAndUpdate(
      { _id: req.params.id, businessId: req.businessId },
      { $set: { active: false } },
      { new: true }
    );
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'Staff account deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
