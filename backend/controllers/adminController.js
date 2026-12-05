const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Task = require('../models/Task');
const Transaction = require('../models/Transaction');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ─── Employees ────────────────────────────────────────────────────────────────

// GET /api/admin/employees
exports.getAllEmployees = async (req, res, next) => {
  try {
    const { status, department, search, page = 1, limit = 50 } = req.query;
    const query = { role: 'employee' };

    if (status && ['active', 'inactive'].includes(status)) query.status = status;
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [employees, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        employees: employees.map((e) => e.toSafeObject()),
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/employees/:id
exports.getEmployee = async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) throw new AppError('Employee not found.', 404);

    res.json({ success: true, data: { employee: employee.toSafeObject() } });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/employees
exports.createEmployee = async (req, res, next) => {
  try {
    const { name, email, phone, employeeId, password, department, position, joiningDate, status } = req.body;

    if (!name || !email || !employeeId || !password) {
      throw new AppError('Name, email, employee ID, and password are required.', 400);
    }
    if (password.length < 6) throw new AppError('Password must be at least 6 characters.', 400);

    const existing = await User.findOne({ $or: [{ email }, { employeeId }] });
    if (existing) {
      throw new AppError(
        existing.email === email ? 'Email already in use.' : 'Employee ID already in use.',
        409
      );
    }

    const employee = await User.create({
      name,
      email,
      phone,
      employeeId,
      passwordHash: password,
      role: 'employee',
      department,
      position,
      joiningDate: joiningDate ? new Date(joiningDate) : null,
      status: status || 'active',
    });

    await Activity.create({
      user: req.user._id,
      employeeId: req.user.employeeId,
      employeeName: req.user.name,
      action: 'Employee created',
      details: `Created employee account for ${name} (${employeeId})`,
    });

    logger.info(`Admin ${req.user.email} created employee: ${email}`);

    res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: { employee: employee.toSafeObject() },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/admin/employees/:id
exports.updateEmployee = async (req, res, next) => {
  try {
    const { name, phone, department, position, joiningDate, employeeId } = req.body;
    const disallowedFields = ['email', 'passwordHash', 'role'];
    disallowedFields.forEach((f) => delete req.body[f]);

    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) throw new AppError('Employee not found.', 404);

    if (name) employee.name = name;
    if (phone !== undefined) employee.phone = phone;
    if (department !== undefined) employee.department = department;
    if (position !== undefined) employee.position = position;
    if (joiningDate !== undefined) employee.joiningDate = joiningDate ? new Date(joiningDate) : null;
    if (employeeId && employeeId !== employee.employeeId) {
      const clash = await User.findOne({ employeeId, _id: { $ne: employee._id } });
      if (clash) throw new AppError('Employee ID already in use.', 409);
      employee.employeeId = employeeId;
    }

    await employee.save();

    logger.info(`Admin ${req.user.email} updated employee: ${employee.email}`);
    res.json({ success: true, message: 'Employee updated.', data: { employee: employee.toSafeObject() } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/employees/:id
exports.deleteEmployee = async (req, res, next) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) throw new AppError('Employee not found.', 404);

    await Activity.create({
      user: req.user._id,
      employeeId: req.user.employeeId,
      employeeName: req.user.name,
      action: 'Employee deleted',
      details: `Deleted employee ${employee.name} (${employee.employeeId})`,
    });

    await employee.deleteOne();
    logger.info(`Admin ${req.user.email} deleted employee: ${employee.email}`);

    res.json({ success: true, message: 'Employee deleted.' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/employees/:id/status
exports.updateEmployeeStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      throw new AppError('Status must be "active" or "inactive".', 400);
    }

    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) throw new AppError('Employee not found.', 404);

    employee.status = status;
    await employee.save({ validateBeforeSave: false });

    await Activity.create({
      user: employee._id,
      employeeId: employee.employeeId,
      employeeName: employee.name,
      action: status === 'active' ? 'Account activated' : 'Account deactivated',
      details: `Account ${status} by admin ${req.user.name}`,
    });

    logger.info(`Admin ${req.user.email} set employee ${employee.email} to ${status}`);
    res.json({ success: true, message: `Employee ${status}.`, data: { employee: employee.toSafeObject() } });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/employees/:id/reset-password
exports.resetEmployeePassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      throw new AppError('New password must be at least 6 characters.', 400);
    }

    const employee = await User.findOne({ _id: req.params.id, role: 'employee' }).select('+passwordHash');
    if (!employee) throw new AppError('Employee not found.', 404);

    employee.passwordHash = newPassword;
    await employee.save();

    await Activity.create({
      user: employee._id,
      employeeId: employee.employeeId,
      employeeName: employee.name,
      action: 'Password changed',
      details: `Password reset by admin ${req.user.name}`,
    });

    logger.info(`Admin ${req.user.email} reset password for: ${employee.email}`);
    res.json({ success: true, message: 'Password reset successfully.' });
  } catch (error) {
    next(error);
  }
};

// ─── Dashboard stats ──────────────────────────────────────────────────────────

// GET /api/admin/dashboard/stats
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [total, active, inactive, recentActivity] = await Promise.all([
      User.countDocuments({ role: 'employee' }),
      User.countDocuments({ role: 'employee', status: 'active' }),
      User.countDocuments({ role: 'employee', status: 'inactive' }),
      Activity.find().sort({ createdAt: -1 }).limit(10).populate('user', 'name employeeId'),
    ]);

    res.json({
      success: true,
      data: {
        employees: { total, active, inactive },
        recentActivity: recentActivity.map((a) => ({
          id: a._id,
          employeeName: a.employeeName,
          employeeId: a.employeeId,
          action: a.action,
          details: a.details,
          timestamp: a.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Activity log ─────────────────────────────────────────────────────────────

// GET /api/admin/activity
exports.getAllActivity = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, employeeId } = req.query;
    const query = employeeId ? { employeeId } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [activities, total] = await Promise.all([
      Activity.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Activity.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        activities: activities.map((a) => ({
          id: a._id,
          employeeName: a.employeeName,
          employeeId: a.employeeId,
          action: a.action,
          details: a.details,
          timestamp: a.createdAt,
        })),
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Transactions ─────────────────────────────────────────────────────────────

// GET /api/admin/transactions
exports.getTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, status } = req.query;
    const query = status ? { status } : {};
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [transactions, total] = await Promise.all([
      Transaction.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Transaction.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { transactions, total, page: parseInt(page) },
    });
  } catch (error) {
    next(error);
  }
};
