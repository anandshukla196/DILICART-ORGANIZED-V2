const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');

const router = express.Router();

const Order = require('../models/Order');
const Product = require('../models/product');

const { requireAuth, requireAdmin } = require('../middleware/auth');

// ========================================
// POST /api/orders
// Place New Order
// ========================================

router.post('/', requireAuth, async (req, res) => {
    const updatedProducts = [];

    try {
        const { items, shippingAddress, paymentMethod } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Your cart is empty'
            });
        }

        const address = (
            shippingAddress || req.user.address || ''
        ).trim();

        if (!address) {
            return res.status(400).json({
                success: false,
                message: 'Delivery address is required'
            });
        }

        const method = paymentMethod || 'COD';

        if (!['COD', 'UPI'].includes(method)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }

        // Validate and combine duplicate products
        const quantities = new Map();

        for (const item of items) {
            const productId = item.productId || item._id;
            const quantity = Number(item.quantity || 1);

            if (
                !mongoose.Types.ObjectId.isValid(productId) ||
                !Number.isInteger(quantity) ||
                quantity < 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product or quantity'
                });
            }

            const id = productId.toString();

            quantities.set(
                id,
                (quantities.get(id) || 0) + quantity
            );
        }

        const orderItems = [];
        let totalAmount = 0;

        // Verify product prices and stock from MongoDB
        for (const [productId, quantity] of quantities) {

            const product = await Product.findById(productId);

            if (!product) {
                throw new Error(`Product not found: ${productId}`);
            }

            if (product.stock < quantity) {
                throw new Error(
                    `Insufficient stock for ${product.name}`
                );
            }

            const price = Number(product.price);

            if (!Number.isFinite(price) || price < 0) {
                throw new Error('Invalid product price');
            }

            orderItems.push({
                productId: product._id,
                name: product.name,
                image: product.image,
                price,
                quantity
            });

            totalAmount += price * quantity;
        }

        // Reduce stock safely
        for (const item of orderItems) {

            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: item.productId,
                    stock: { $gte: item.quantity }
                },
                {
                    $inc: { stock: -item.quantity }
                },
                {
                    new: true
                }
            );

            if (!updatedProduct) {
                throw new Error(
                    `Stock changed for ${item.name}. Please try again.`
                );
            }

            updatedProducts.push(item);
        }

        const orderNumber =
            'DILI-' + crypto.randomBytes(4).toString('hex').toUpperCase();

        const order = await Order.create({
            orderNumber,
            customer: req.user._id,
            items: orderItems,
            shippingAddress: address,
            totalAmount,
            paymentMethod: method,

            // Never trust payment status from frontend
            paymentStatus: 'Pending',

            status: 'Placed',

            expectedDelivery: new Date(
                Date.now() + 3 * 24 * 60 * 60 * 1000
            )
        });

        return res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: order
        });

    } catch (error) {

        // Restore stock if order creation fails
        for (const item of updatedProducts) {
            await Product.updateOne(
                { _id: item.productId },
                { $inc: { stock: item.quantity } }
            ).catch(console.error);
        }

        console.error('Order creation error:', error);

        return res.status(400).json({
            success: false,
            message: error.message || 'Unable to place order'
        });
    }
});


// ========================================
// GET /api/orders
// Customer: Own Orders
// Admin: All Orders
// ========================================

router.get('/', requireAuth, async (req, res) => {

    try {
        const filter = req.user.role === 'admin'
            ? {}
            : { customer: req.user._id };

        const orders = await Order.find(filter)
            .populate('customer', 'name email phone')
            .sort({ createdAt: -1 });

        return res.json({
            success: true,
            count: orders.length,
            data: orders
        });

    } catch (error) {
        console.error('Fetch orders error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch orders'
        });
    }
});


// ========================================
// GET /api/orders/:id
// Single Order Details
// ========================================

router.get('/:id', requireAuth, async (req, res) => {

    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order ID'
            });
        }

        const filter = {
            _id: req.params.id
        };

        if (req.user.role !== 'admin') {
            filter.customer = req.user._id;
        }

        const order = await Order.findOne(filter)
            .populate('customer', 'name email phone');

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.json({
            success: true,
            data: order
        });

    } catch (error) {
        console.error('Order details error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch order details'
        });
    }
});


// ========================================
// PATCH /api/orders/:id/status
// Admin: Update Order Status
// ========================================

router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {

    try {
        const { status } = req.body;

        const allowedStatuses = [
            'Placed',
            'Confirmed',
            'Processing',
            'Shipped',
            'Delivered',
            'Cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid order status'
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.json({
            success: true,
            message: 'Order status updated',
            data: order
        });

    } catch (error) {
        console.error('Update order error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update order'
        });
    }
});

module.exports = router;