const express = require('express');
const { param, body, validationResult } = require('express-validator');
const { requireAuth, requireEmployee } = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  getTasks,
  updateTaskStatus,
  getAttendance,
  checkIn,
  checkOut,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getMyActivity,
} = require('../controllers/employeeController');

const router = express.Router();

// All employee routes require authentication AND employee role
router.use(requireAuth, requireEmployee);

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
}

// ── Profile ───────────────────────────────────────────────────────────────────
router.get('/profile', getProfile);
router.put('/profile', [body('phone').optional().trim()], validate, updateProfile);

// ── Tasks ─────────────────────────────────────────────────────────────────────
router.get('/tasks', getTasks);
router.put(
  '/tasks/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid task ID.'),
    body('status').isIn(['in-progress', 'completed']).withMessage('Status must be "in-progress" or "completed".'),
  ],
  validate,
  updateTaskStatus
);

// ── Attendance ────────────────────────────────────────────────────────────────
router.get('/attendance', getAttendance);
router.post('/attendance/checkin', checkIn);
router.post('/attendance/checkout', checkOut);

// ── Notifications ─────────────────────────────────────────────────────────────
router.get('/notifications', getNotifications);
router.patch(
  '/notifications/:id/read',
  [param('id').isMongoId().withMessage('Invalid notification ID.')],
  validate,
  markNotificationRead
);
router.patch('/notifications/read-all', markAllNotificationsRead);

// ── Activity ──────────────────────────────────────────────────────────────────
router.get('/activity', getMyActivity);

module.exports = router;
