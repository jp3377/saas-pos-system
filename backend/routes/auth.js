const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const slugify = require('slugify');
const Business = require('../models/Business');
const User = require('../models/User');
const auth = require('../middleware/auth');

const sign = (user) =>
  jwt.sign(
    { userId: user._id, businessId: user.businessId, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

async function uniqueSlug(name) {
  const base = slugify(name, { lower: true, strict: true }) || 'shop';
  let slug = base;
  let n = 1;
  while (await Business.findOne({ slug })) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

// POST /api/auth/register — creates a new business + its first (owner) user
router.post('/register', async (req, res) => {
  try {
    const { businessName, ownerName, email, password, phone } = req.body;
    if (!businessName || !ownerName || !email || !password) {
      return res.status(400).json({ success: false, message: 'Business name, your name, email and password are all required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const business = await Business.create({
      name: businessName.trim(),
      slug: await uniqueSlug(businessName),
      phone: phone || '',
    });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      businessId: business._id,
      name: ownerName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'owner',
    });

    const token = sign(user);
    res.status(201).json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, emoji: user.emoji, color: user.color, upiId: user.upiId },
      business: { id: business._id, name: business.name, slug: business.slug },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.active) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const business = await Business.findById(user.businessId);
    const token = sign(user);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, emoji: user.emoji, color: user.color, upiId: user.upiId },
      business: { id: business._id, name: business.name, slug: business.slug },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me — hydrate frontend session on load / refresh
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || !user.active) return res.status(401).json({ success: false, message: 'Invalid session' });
    const business = await Business.findById(req.user.businessId);
    if (!business) return res.status(401).json({ success: false, message: 'Business not found' });
    res.json({
      success: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, emoji: user.emoji, color: user.color, upiId: user.upiId },
      business,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/staff — owner creates a login for a staff member.
// Every staff member gets their own account; sales they place are auto-attributed to them (see routes/orders.js).
router.post('/staff', auth, async (req, res) => {
  try {
    if (req.user.role !== 'owner') return res.status(403).json({ success: false, message: 'Only the owner can add staff logins' });
    const { name, email, password, emoji, color, upiId, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Name, email and password required' });
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return res.status(409).json({ success: false, message: 'Email already in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      businessId: req.businessId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: role === 'manager' ? 'manager' : 'staff',
      emoji: emoji || '👤',
      color: color || '#c17f3c',
      upiId: upiId || '',
    });
    res.status(201).json({ success: true, data: { id: user._id, name: user.name, email: user.email, role: user.role, emoji: user.emoji, color: user.color, upiId: user.upiId } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
