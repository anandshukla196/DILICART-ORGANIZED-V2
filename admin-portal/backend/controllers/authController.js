const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const User = require('../models/User');
const Activity = require('../models/Activity');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ── Token Helpers ─────────────────────────────────────────────

function signAccessToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    }
  );
}

function signRefreshToken(userId) {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    }
  );
}

// ── Set Cookies ───────────────────────────────────────────────

function setCookies(res, accessToken, refreshToken) {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('jwt', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    signed: true,
    maxAge: 8 * 60 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    signed: true,
    path: '/api/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

// ── Clear Cookies ─────────────────────────────────────────────

function clearCookies(res) {
  res.clearCookie('jwt');

  res.clearCookie('refreshToken', {
    path: '/api/auth/refresh',
  });
}
// ── POST /api/auth/register ─────────────────────────────

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      throw new AppError(
        'Email is already registered.',
        409
      );
    }

    // Create customer
    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash: password,
      phone: phone || '',
      role: 'customer',
    });

    // Generate tokens
    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    user.refreshToken = refreshToken;

    await user.save({
      validateBeforeSave: false,
    });

    // Set authentication cookies
    setCookies(res, accessToken, refreshToken);

    logger.info(`Customer registered: ${user.email}`);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        user: user.toSafeObject(),
        accessToken,
        role: user.role,
      },
    });

  } catch (error) {
    if (error.code === 11000) {
      return next(
        new AppError('Email is already registered.', 409)
      );
    }

    next(error);
  }
};
// ── POST /api/auth/login ──────────────────────────────────────

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError(
        'Email and password are required.',
        400
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+passwordHash');

    const isMatch = user
      ? await user.comparePassword(password)
      : false;

    // TEMPORARY PRODUCTION DIAGNOSTIC
    console.log('========== LOGIN DIAGNOSTIC ==========');

    console.log(
      'Database:',
      mongoose.connection.name
    );

    console.log(
      'Email:',
      normalizedEmail
    );

    console.log(
      'User Found:',
      Boolean(user)
    );

    console.log(
      'Password Match:',
      user ? isMatch : 'NOT CHECKED'
    );

    console.log(
      'Status:',
      user?.status || 'USER NOT FOUND'
    );

    console.log(
      'Role:',
      user?.role || 'USER NOT FOUND'
    );

    console.log('======================================');

    // Check user and password
    if (!user || !isMatch) {
      throw new AppError(
        'Invalid email or password.',
        401
      );
    }

    // Check account status
    if (user.status === 'inactive') {
      throw new AppError(
        'Your account has been deactivated. Please contact an administrator.',
        403
      );
    }

    // Update last login
    user.lastLogin = new Date();

    // Generate tokens
    const accessToken = signAccessToken(user._id);

    const refreshToken = signRefreshToken(user._id);

    user.refreshToken = refreshToken;

    await user.save({
      validateBeforeSave: false,
    });

    // Record login activity
    await Activity.create({
      user: user._id,
      employeeId: user.employeeId,
      employeeName: user.name,
      action: 'Login',

      details: `Logged in from ${
        req.headers['x-forwarded-for'] ||
        req.socket.remoteAddress ||
        'unknown'
      }`,

      ipAddress:
        req.headers['x-forwarded-for'] ||
        req.socket.remoteAddress ||
        '',

      userAgent:
        req.headers['user-agent'] || '',
    });

    // Set authentication cookies
    setCookies(
      res,
      accessToken,
      refreshToken
    );

    logger.info(
      `User logged in: ${user.email} (${user.role})`
    );

    // Send response
    res.json({
      success: true,
      message: 'Login successful',

      data: {
        user: user.toSafeObject(),
        accessToken,
        role: user.role,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/logout ─────────────────────────────────────

exports.logout = async (req, res, next) => {
  try {
    if (req.user) {

      await User.findByIdAndUpdate(
        req.user._id,
        {
          $unset: {
            refreshToken: 1,
          },
        }
      );

      await Activity.create({
        user: req.user._id,
        employeeId: req.user.employeeId,
        employeeName: req.user.name,
        action: 'Logout',
        details: 'User logged out',
      });

      logger.info(
        `User logged out: ${req.user.email}`
      );
    }

    clearCookies(res);

    res.json({
      success: true,
      message: 'Logged out successfully.',
    });

  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/refresh ────────────────────────────────────

exports.refresh = async (req, res, next) => {
  try {

    const token = req.signedCookies?.refreshToken;

    if (!token) {
      throw new AppError(
        'Refresh token not found. Please log in again.',
        401
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_REFRESH_SECRET
      );

    } catch {
      throw new AppError(
        'Refresh token invalid or expired. Please log in again.',
        401
      );
    }

    const user = await User.findById(
      decoded.id
    ).select('+refreshToken');

    if (
      !user ||
      user.refreshToken !== token
    ) {
      throw new AppError(
        'Refresh token reuse detected. Please log in again.',
        401
      );
    }

    if (user.status === 'inactive') {
      throw new AppError(
        'Account has been deactivated.',
        403
      );
    }

    // Generate new tokens
    const newAccessToken = signAccessToken(
      user._id
    );

    const newRefreshToken = signRefreshToken(
      user._id
    );

    user.refreshToken = newRefreshToken;

    await user.save({
      validateBeforeSave: false,
    });

    setCookies(
      res,
      newAccessToken,
      newRefreshToken
    );

    res.json({
      success: true,

      data: {
        accessToken: newAccessToken,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ── GET /api/auth/me ──────────────────────────────────────────

exports.getMe = async (req, res) => {

  res.json({
    success: true,

    data: {
      user: req.user.toSafeObject(),
    },
  });

};