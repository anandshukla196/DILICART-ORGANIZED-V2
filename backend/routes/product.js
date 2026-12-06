const express = require('express');
const router = express.Router();
const Product = require('../models/product');

// GET /api/product - Fetch all product
router.get('/', async (req, res, next) => {
  try {
    const product = await Product.find().sort({ createdAt: -1 }).lean();
    res.json({
      success: true,
      count: product.length,
      data: product,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/product/:id - Fetch single product by ID
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

// POST /api/product - Create a new product
router.post('/', async (req, res, next) => {
  try {
    const { name, price, image, category, stock } = req.body;
    const product = await Product.create({ name, price, image, category, stock });
    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;