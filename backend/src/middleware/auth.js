const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Mock users for demo mode (when DB is unavailable)
const MOCK_USERS = {
  'mock-id-admin': { _id: 'mock-id-admin', name: 'Admin User', email: 'admin@movicloudlabs.com', role: 'admin', isActive: true },
  'mock-id-hr':    { _id: 'mock-id-hr',    name: 'HR User',    email: 'hr@movicloudlabs.com',    role: 'hr',    isActive: true },
  'mock-id-pmo':   { _id: 'mock-id-pmo',   name: 'PMO User',   email: 'pmo@movicloudlabs.com',   role: 'pmo',   isActive: true },
  'mock-id-intern':{ _id: 'mock-id-intern', name: 'Intern User',email: 'intern@movicloudlabs.com', role: 'intern',isActive: true },
};

const protect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');

    // --- MOCK MODE: bypass DB lookup for demo users ---
    if (decoded.id && decoded.id.startsWith('mock-id-')) {
      req.user = MOCK_USERS[decoded.id];
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Not authorized, mock user not found' });
      }
      return next();
    }
    // --- END MOCK MODE ---

    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user || !req.user.isActive) {
      return res.status(401).json({ success: false, message: 'Not authorized, user not found or inactive' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
