const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    customer: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    method: {
      type: String,
      enum: ['GCash', 'Cash on Delivery', 'Credit Card', 'Maya', 'Bank Transfer'],
      required: true,
    },
    status: {
      type: String,
      enum: ['completed', 'pending', 'refunded', 'failed'],
      default: 'pending',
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

transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ method: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
