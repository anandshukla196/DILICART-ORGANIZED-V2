const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
    },
    checkIn: {
      type: Date,
      default: null,
    },
    checkOut: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'late', 'half-day'],
      default: 'present',
    },
    hoursWorked: {
      type: Number,
      default: 0,
      min: 0,
      max: 24,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);

attendanceSchema.index({ user: 1, date: -1 });
// Prevent duplicate attendance records for the same user on the same date
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

// Virtual: formatted check-in time
attendanceSchema.virtual('checkInFormatted').get(function () {
  if (!this.checkIn) return '-';
  return this.checkIn.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
});

// Pre-save: auto-calculate hours worked
attendanceSchema.pre('save', function (next) {
  if (this.checkIn && this.checkOut) {
    const diff = (this.checkOut - this.checkIn) / (1000 * 60 * 60);
    this.hoursWorked = Math.round(diff * 100) / 100;
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
