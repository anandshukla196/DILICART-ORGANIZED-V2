const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// ─── Profile ──────────────────────────────────────────────────────────────────

// GET /api/employee/profile
exports.getProfile = async (req, res) => {
  res.json({
    success: true,
    data: { employee: req.user.toSafeObject() },
  });
};

// PUT /api/employee/profile
exports.updateProfile = async (req, res, next) => {
  try {
    // Employees can only update their own phone number
    const allowedFields = ['phone'];
    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    if (Object.keys(updates).length === 0) {
      throw new AppError('No updateable fields provided. Employees may only update their phone number.', 400);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });

    await Activity.create({
      user: req.user._id,
      employeeId: req.user.employeeId,
      employeeName: req.user.name,
      action: 'Profile updated',
      details: `Updated field(s): ${Object.keys(updates).join(', ')}`,
    });

    res.json({ success: true, message: 'Profile updated.', data: { employee: user.toSafeObject() } });
  } catch (error) {
    next(error);
  }
};

// ─── Tasks ────────────────────────────────────────────────────────────────────

// GET /api/employee/tasks
exports.getTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { assignedTo: req.user._id };
    if (status) query.status = status;

    const tasks = await Task.find(query)
      .populate('assignedBy', 'name')
      .sort({ dueDate: 1, priority: -1 });

    res.json({ success: true, data: { tasks } });
  } catch (error) {
    next(error);
  }
};

// PUT /api/employee/tasks/:id/status
exports.updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['in-progress', 'completed'];
    if (!validStatuses.includes(status)) {
      throw new AppError('Employees can only set status to "in-progress" or "completed".', 400);
    }

    const task = await Task.findOne({ _id: req.params.id, assignedTo: req.user._id });
    if (!task) throw new AppError('Task not found or not assigned to you.', 404);

    task.status = status;
    if (status === 'completed') task.completedAt = new Date();
    await task.save();

    if (status === 'completed') {
      await Activity.create({
        user: req.user._id,
        employeeId: req.user.employeeId,
        employeeName: req.user.name,
        action: 'Task completed',
        details: `Completed task: "${task.title}"`,
      });
    }

    res.json({ success: true, message: `Task marked as ${status}.`, data: { task } });
  } catch (error) {
    next(error);
  }
};

// ─── Attendance ───────────────────────────────────────────────────────────────

// GET /api/employee/attendance
exports.getAttendance = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const query = { user: req.user._id };

    if (month && year) {
      const start = new Date(parseInt(year), parseInt(month) - 1, 1);
      const end = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(query).sort({ date: -1 });
    const summary = {
      present: records.filter((r) => r.status === 'present').length,
      absent: records.filter((r) => r.status === 'absent').length,
      late: records.filter((r) => r.status === 'late').length,
      halfDay: records.filter((r) => r.status === 'half-day').length,
      totalHours: records.reduce((s, r) => s + r.hoursWorked, 0),
    };

    res.json({ success: true, data: { records, summary } });
  } catch (error) {
    next(error);
  }
};

// POST /api/employee/attendance/checkin
exports.checkIn = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await Attendance.findOne({ user: req.user._id, date: today });
    if (existing && existing.checkIn) {
      throw new AppError('You have already checked in today.', 409);
    }

    const now = new Date();
    const nineAM = new Date(today);
    nineAM.setHours(9, 0, 0, 0);
    const isLate = now > nineAM;

    const record = existing || new Attendance({ user: req.user._id, date: today });
    record.checkIn = now;
    record.status = isLate ? 'late' : 'present';
    await record.save();

    await Activity.create({
      user: req.user._id,
      employeeId: req.user.employeeId,
      employeeName: req.user.name,
      action: 'Attendance marked',
      details: `Check-in at ${now.toLocaleTimeString('en-PH')}${isLate ? ' (late)' : ''}`,
    });

    res.json({ success: true, message: 'Checked in successfully.', data: { record } });
  } catch (error) {
    next(error);
  }
};

// POST /api/employee/attendance/checkout
exports.checkOut = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const record = await Attendance.findOne({ user: req.user._id, date: today });
    if (!record || !record.checkIn) throw new AppError('No check-in found for today.', 400);
    if (record.checkOut) throw new AppError('You have already checked out today.', 409);

    record.checkOut = new Date();
    await record.save();

    await Activity.create({
      user: req.user._id,
      employeeId: req.user.employeeId,
      employeeName: req.user.name,
      action: 'Attendance marked',
      details: `Check-out at ${record.checkOut.toLocaleTimeString('en-PH')}`,
    });

    res.json({ success: true, message: 'Checked out successfully.', data: { record } });
  } catch (error) {
    next(error);
  }
};

// ─── Notifications ────────────────────────────────────────────────────────────

// GET /api/employee/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const { unread } = req.query;
    const query = { user: req.user._id };
    if (unread === 'true') query.read = false;

    const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(50);
    const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });

    res.json({ success: true, data: { notifications, unreadCount } });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/employee/notifications/:id/read
exports.markNotificationRead = async (req, res, next) => {
  try {
    const notif = await Notification.findOne({ _id: req.params.id, user: req.user._id });
    if (!notif) throw new AppError('Notification not found.', 404);

    notif.read = true;
    await notif.save();

    res.json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/employee/notifications/read-all
exports.markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

// ─── Own Activity ─────────────────────────────────────────────────────────────

// GET /api/employee/activity
exports.getMyActivity = async (req, res, next) => {
  try {
    const activities = await Activity.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      data: {
        activities: activities.map((a) => ({
          id: a._id,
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
