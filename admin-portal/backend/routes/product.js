const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const Product = require('../models/product');
const { requireAuth, requireAdmin } = require('../middleware/auth');

// GET /api/product - Fetch all products
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/product/:id - Fetch single product
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/product - Admin only: Create product
router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { name, price, image, category, stock } = req.body;

    if (!name || price === undefined || !image) {
      return res.status(400).json({
        success: false,
        message: 'Name, price and image are required',
      });
    }

    const product = await Product.create({
      name,
      price,
      image,
      category,
      stock: stock === undefined ? 0 : stock,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/product/:id/stock - Admin only: Update stock
router.patch('/:id/stock', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { stock } = req.body;

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID',
      });
    }

    if (
      stock === undefined ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Stock must be a non-negative integer',
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { stock } },
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Stock updated successfully',
      data: product,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;