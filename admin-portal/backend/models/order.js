const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('./order');
const Product = require('../models/Product');

// POST /api/orders - Save new order in MongoDB
router.post('/', async (req, res, next) => {
  try {
    const {
      customerName = 'Guest Customer',
      customerPhone = '',
      shippingAddress = '',
      items = [],
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one item is required',
      });
    }

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const qty = Math.max(1, Number(item.quantity) || 1);

      if (item.productId && mongoose.Types.ObjectId.isValid(item.productId)) {
        const dbProduct = await Product.findById(item.productId);
        if (!dbProduct) {
          return res.status(404).json({
            success: false,
            message: `Product not found: ${item.productId}`,
          });
        }
        const unitPrice = Number(dbProduct.price);
        verifiedItems.push({
          productId: dbProduct._id,
          name: dbProduct.name,
          price: unitPrice,
          quantity: qty,
        });
        totalAmount += unitPrice * qty;
      } else {
        const unitPrice = Number(item.price);
        if (!item.name || Number.isNaN(unitPrice) || unitPrice < 0) {
          return res.status(400).json({
            success: false,
            message: 'Invalid item details',
          });
        }
        verifiedItems.push({
          productId: item.productId || new mongoose.Types.ObjectId(),
          name: item.name,
          price: unitPrice,
          quantity: qty,
        });
        totalAmount += unitPrice * qty;
      }
    }

    const order = await Order.create({
      customerName,
      customerPhone,
      shippingAddress,
      items: verifiedItems,
      totalAmount,
      status: 'Confirmed',
    });

    res.status(201).json({
      success: true,
      message: 'Order saved to MongoDB',
      data: order,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders - Fetch all orders for Admin Portal
router.get('/', async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status - Update order status from Admin Portal
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;