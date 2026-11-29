// src/middleware/authMiddleware.js
// JWT and Session Authentication Middleware

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { getDatabase } = require('../db/database');

// Secure JWT Secret Handling:
// In production, if JWT_SECRET is not configured, generate a cryptographically random secret at startup.
// Never use predictable production defaults.
let resolvedJwtSecret = process.env.JWT_SECRET;
if (!resolvedJwtSecret) {
  if (process.env.NODE_ENV === 'production') {
    resolvedJwtSecret = crypto.randomBytes(32).toString('hex');
    console.warn('⚠️ [Security] JWT_SECRET was not set in production. Generated a secure random 256-bit secret for this process.');
  } else {
    resolvedJwtSecret = 'karyavaani_dev_jwt_secret_indic_ai_platform';
  }
}
const JWT_SECRET = resolvedJwtSecret;

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please provide a valid Bearer token.'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getDatabase();
    const user = db.get('SELECT id, name, phone, email, role, is_guest, aadhaar_linked, city FROM users WHERE id = ?', [decoded.id]);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User account not found or has been removed.'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired authentication session. Please sign in again.'
    });
  }
}

// Optional auth: attaches req.user if present, but doesn't block if missing
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const db = getDatabase();
      const user = db.get('SELECT id, name, phone, email, role, is_guest, aadhaar_linked, city FROM users WHERE id = ?', [decoded.id]);
      if (user) req.user = user;
    } catch (e) {
      // ignore
    }
  }
  next();
}

module.exports = {
  authenticate,
  optionalAuth,
  JWT_SECRET
};
