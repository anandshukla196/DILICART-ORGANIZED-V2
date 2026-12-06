const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ============================================================
// TOKEN HELPERS
// ============================================================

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

// ============================================================
// COOKIE HELPERS
// ============================================================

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

function clearCookies(res) {
  res.clearCookie('jwt');
  res.clearCookie('refreshToken', {
    path: '/api/auth/refresh',
  });
}

// ============================================================
// POST /api/auth/register
// CUSTOMER REGISTRATION
// ============================================================

exports.register = async (req, res, next) => {
  try {
const { name, email, password, phone, address } = req.body || {};

    // Required field validation
    if (!name || !email || !password) {
      throw new AppError(
        'Name, email and password are required.',
        400
      );
    }

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      throw new AppError('Invalid input data.', 400);
    }

    const cleanName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    // Name validation
    if (cleanName.length < 2 || cleanName.length > 100) {
      throw new AppError(
        'Name must be between 2 and 100 characters.',
        400
      );
    }

    // Email validation
    const emailRegex =
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/;

    if (!emailRegex.test(cleanEmail)) {
      throw new AppError('Please enter a valid email.', 400);
    }

    // Password validation
    if (password.length < 8) {
      throw new AppError(
        'Password must contain at least 8 characters.',
        400
      );
    }

    if (password.length > 128) {
      throw new AppError(
        'Password cannot exceed 128 characters.',
        400
      );
    }

    // Phone validation
    if (phone !== undefined && typeof phone !== 'string') {
      throw new AppError('Invalid phone number.', 400);
    }

    const cleanPhone = phone ? phone.trim() : '';

    if (cleanPhone.length > 20) {
      throw new AppError(
        'Phone number cannot exceed 20 characters.',
        400
      );
    }

    // Check whether email already exists
    const existingUser = await User.findOne({
      email: cleanEmail,
    });

    if (existingUser) {
      throw new AppError(
        'An account with this email already exists.',
        409
      );
    }

    // Create customer account
    // Never accept role from frontend request
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      passwordHash: password,
     phone: cleanPhone,
address: typeof address === 'string' ? address.trim() : '',
role: 'customer',
      status: 'active',
    });

    // Generate JWT tokens
    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);

    // Save refresh token
    user.refreshToken = refreshToken;

    await user.save({
      validateBeforeSave: false,
    });

    // Record registration activity
    try {
      await Activity.create({
        user: user._id,
        employeeName: user.name,
        action: 'Account registered',
        details: 'New customer account registered.',
        ipAddress: req.ip || '',
        userAgent: req.headers['user-agent'] || '',
      });
    } catch (activityError) {
      logger.error(
        `Registration activity logging failed: ${activityError.message}`
      );
    }

    // Set authentication cookies
    setCookies(res, accessToken, refreshToken);

    logger.info(`Customer registered: ${user.email}`);

    return res.status(201).json({
      success: true,
      message: 'Customer account created successfully.',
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

// ============================================================
// POST /api/auth/login
// LOGIN
// ============================================================

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new AppError(
        'Email and password are required.',
        400
      );
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select('+passwordHash');

    if (!user) {
      throw new AppError(
        'Invalid email or password.',
        401
      );
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      throw new AppError(
        'Invalid email or password.',
        401
      );
    }

    if (user.status === 'inactive') {
      throw new AppError(
        'Your account has been deactivated. Please contact an administrator.',
        403
      );
    }

    // Update last login
    user.lastLogin = new Date();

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
      details: `Logged in from ${req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'}`,
      ipAddress:
        req.headers['x-forwarded-for'] ||
        req.socket.remoteAddress ||
        '',
      userAgent: req.headers['user-agent'] || '',
    });

    setCookies(res, accessToken, refreshToken);

    logger.info(
      `User logged in: ${user.email} (${user.role})`
    );

    return res.json({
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

// ============================================================
// POST /api/auth/logout
// LOGOUT
// ============================================================

exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(
        req.user._id,
        {
          $unset: { refreshToken: 1 },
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

    return res.json({
      success: true,
      message: 'Logged out successfully.',
    });

  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/auth/refresh
// REFRESH ACCESS TOKEN
// ============================================================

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

    const user = await User.findById(decoded.id)
      .select('+refreshToken');

    if (!user || user.refreshToken !== token) {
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

    const newAccessToken = signAccessToken(user._id);
    const newRefreshToken = signRefreshToken(user._id);

    user.refreshToken = newRefreshToken;

    await user.save({
      validateBeforeSave: false,
    });

    setCookies(
      res,
      newAccessToken,
      newRefreshToken
    );

    return res.json({
      success: true,
      data: {
        accessToken: newAccessToken,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/auth/me
// GET LOGGED-IN USER PROFILE
// ============================================================

exports.getMe = async (req, res) => {
  return res.json({
    success: true,
    data: {
      user: req.user.toSafeObject(),
    },
  });
};