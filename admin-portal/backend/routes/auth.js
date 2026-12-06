const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const {
  register,
  login,
  logout,
  refresh,
  getMe,
} = require('../controllers/authController');

const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }

  next();
}

// CUSTOMER REGISTRATION
router.post(
  '/register',
  authLimiter,
  [
    body('name')
      .isString()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Name must be between 2 and 100 characters.'),

    body('email')
      .isEmail()
      .withMessage('Please enter a valid email.')
      .normalizeEmail(),

    body('password')
      .isString()
      .isLength({ min: 8, max: 128 })
      .withMessage('Password must contain 8 to 128 characters.'),

    body('phone')
      .optional({ checkFalsy: true })
      .isString()
      .trim()
      .isLength({ max: 20 })
      .withMessage('Phone number cannot exceed 20 characters.'),
  ],
  validate,
  register
);

// CUSTOMER / EMPLOYEE LOGIN
router.post(
  '/login',
  authLimiter,
  [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Valid email is required.'),

    body('password')
      .notEmpty()
      .withMessage('Password is required.'),
  ],
  validate,
  login
);

// LOGOUT
router.post('/logout', requireAuth, logout);

// REFRESH TOKEN
router.post('/refresh', refresh);

// CURRENT USER
router.get('/me', requireAuth, getMe);

module.exports = router;