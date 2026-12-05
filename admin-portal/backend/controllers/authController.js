const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ── Token helpers ─────────────────────────────────────────────────────────────

function signAccessToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

function signRefreshToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
}

function setCookies(res, accessToken, refreshToken) {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('jwt', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    signed: true,
    maxAge: 8 * 60 * 60 * 1000, // 8 hours
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    signed: true,
    path: '/api/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

function clearCookies(res) {
  res.clearCookie('jwt');
  res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      throw new AppError('Invalid email or password.', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status === 'inactive') {
      throw new AppError('Your account has been deactivated. Please contact an administrator.', 403);
    }

    // Update last login
    user.lastLogin = new Date();
    const accessToken = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    // Log the activity
    await Activity.create({
      user: user._id,
      employeeId: user.employeeId,
      employeeName: user.name,
      action: 'Login',
      details: `Logged in from ${req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown'}`,
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
      userAgent: req.headers['user-agent'] || '',
    });

    setCookies(res, accessToken, refreshToken);

    logger.info(`User logged in: ${user.email} (${user.role})`);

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

// ── POST /api/auth/logout ─────────────────────────────────────────────────────

exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

      await Activity.create({
        user: req.user._id,
        employeeId: req.user.employeeId,
        employeeName: req.user.name,
        action: 'Logout',
        details: 'User logged out',
      });

      logger.info(`User logged out: ${req.user.email}`);
    }

    clearCookies(res);

    res.json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/auth/refresh ────────────────────────────────────────────────────

exports.refresh = async (req, res, next) => {
  try {
    const token = req.signedCookies?.refreshToken;
    if (!token) throw new AppError('Refresh token not found. Please log in again.', 401);

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch {
      throw new AppError('Refresh token invalid or expired. Please log in again.', 401);
    }

    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      throw new AppError('Refresh token reuse detected. Please log in again.', 401);
    }

    if (user.status === 'inactive') {
      throw new AppError('Account has been deactivated.', 403);
    }

    const newAccessToken = signAccessToken(user._id);
    const newRefreshToken = signRefreshToken(user._id);
    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    setCookies(res, newAccessToken, newRefreshToken);

    res.json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/auth/me ──────────────────────────────────────────────────────────

exports.getMe = async (req, res) => {
  res.json({
    success: true,
    data: { user: req.user.toSafeObject() },
  });
};
