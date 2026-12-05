const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    employeeId: {
      type: String,
      index: true,
    },
    employeeName: {
      type: String,
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'Login',
        'Logout',
        'Task completed',
        'Task started',
        'Attendance marked',
        'Profile updated',
        'Password changed',
        'Account activated',
        'Account deactivated',
        'Employee created',
        'Employee deleted',
      ],
    },
    details: {
      type: String,
      default: '',
    },
    ipAddress: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);

activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
