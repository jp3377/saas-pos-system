module.exports = (req, res, next) => {
  if (req.user?.role !== 'owner') {
    return res.status(403).json({ success: false, message: 'Only the business owner can do this' });
  }
  next();
};
