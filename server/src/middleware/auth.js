const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protects routes: expects header "Authorization: Bearer <token>"
module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Not authenticated' });

    // INTERVIEW: "Explain how JWT verification works" -> checks signature with the secret + expiry. They may ask for role-based access (add a role field and check req.user.role).
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-passwordHash');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });

    req.user = user; // available to later handlers
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
