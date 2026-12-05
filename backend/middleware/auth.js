const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * Extract JWT from:
 * 1. Authorization header: Bearer <token>
 * 2. Signed cookie: jwt
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  if (req.signedCookies && req.signedCookies.jwt) {
    return req.signedCookies.jwt;
  }
  return null;
}

/**
 * requireAuth — verifies JWT and attaches req.user
 * Returns 401 if not authenticated
 */
async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Session expired. Please log in again.',
          code: 'TOKEN_EXPIRED',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
        code: 'TOKEN_INVALID',
      });
    }

    const user = await User.findById(decoded.id).select('-passwordHash -refreshToken');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.',
      });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact an administrator.',
        code: 'ACCOUNT_INACTIVE',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error(`Auth middleware error: ${error.message}`);
    next(error);
  }
}

/**
 * requireAdmin — must be called after requireAuth
 * Returns 403 if the authenticated user is not an admin
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
  }
  if (req.user.role !== 'admin') {
    logger.warn(`403 Forbidden: ${req.user.email} (${req.user.role}) attempted to access admin route ${req.originalUrl}`);
    return res.status(403).json({
      success: false,
      message: 'Access Forbidden. This endpoint requires administrator privileges.',
      code: 'FORBIDDEN_ADMIN_ONLY',
    });
  }
  next();
}

/**
 * requireEmployee — must be called after requireAuth
 * Returns 403 if the authenticated user is not an employee
 */
function requireEmployee(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
  }
  if (req.user.role !== 'employee') {
    return res.status(403).json({
      success: false,
      message: 'Access Forbidden. This endpoint is for employees only.',
      code: 'FORBIDDEN_EMPLOYEE_ONLY',
    });
  }
  next();
}

/**
 * requireOwnerOrAdmin — employee can only access their own resources;
 * admin can access any resource. Pass resourceUserId as param.
 */
function requireOwnerOrAdmin(resourceUserIdParam = 'id') {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (req.user.role === 'admin') return next();
    const resourceId = req.params[resourceUserIdParam];
    if (req.user._id.toString() !== resourceId) {
      return res.status(403).json({
        success: false,
        message: 'Access Forbidden. You can only access your own data.',
        code: 'FORBIDDEN_OWN_DATA_ONLY',
      });
    }
    next();
  };
}

module.exports = { requireAuth, requireAdmin, requireEmployee, requireOwnerOrAdmin };
