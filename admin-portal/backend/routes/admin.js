const express = require('express');
const { body, param, validationResult } = require('express-validator');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const {
  getAllEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  updateEmployeeStatus,
  resetEmployeePassword,
  getDashboardStats,
  getAllActivity,
  getTransactions,
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication AND admin role
router.use(requireAuth, requireAdmin);

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
router.get('/dashboard/stats', getDashboardStats);

// ── Employees ─────────────────────────────────────────────────────────────────

// GET  /api/admin/employees
router.get('/employees', getAllEmployees);

// POST /api/admin/employees
router.post(
  '/employees',
  [
    body('name').trim().notEmpty().withMessage('Name is required.').isLength({ min: 2, max: 100 }),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required.'),
    body('employeeId').trim().notEmpty().withMessage('Employee ID is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('department').optional().trim(),
    body('position').optional().trim(),
  ],
  validate,
  createEmployee
);

// GET  /api/admin/employees/:id
router.get('/employees/:id', param('id').isMongoId().withMessage('Invalid employee ID.'), validate, getEmployee);

// PUT  /api/admin/employees/:id
router.put('/employees/:id', param('id').isMongoId().withMessage('Invalid ID.'), validate, updateEmployee);

// DELETE /api/admin/employees/:id
router.delete('/employees/:id', param('id').isMongoId().withMessage('Invalid ID.'), validate, deleteEmployee);

// PATCH /api/admin/employees/:id/status
router.patch(
  '/employees/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid ID.'),
    body('status').isIn(['active', 'inactive']).withMessage('Status must be "active" or "inactive".'),
  ],
  validate,
  updateEmployeeStatus
);

// PATCH /api/admin/employees/:id/reset-password
router.patch(
  '/employees/:id/reset-password',
  [
    param('id').isMongoId().withMessage('Invalid ID.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
  ],
  validate,
  resetEmployeePassword
);

// ── Activity ──────────────────────────────────────────────────────────────────
router.get('/activity', getAllActivity);

// ── Transactions ──────────────────────────────────────────────────────────────
router.get('/transactions', getTransactions);

module.exports = router;
