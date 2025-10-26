const express = require('express');
const Order = require('../models/Order');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateId, validateUUID, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', authenticateToken, validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const orders = await Order.getByUserId(req.user.id, { 
      page: parseInt(page), 
      limit: parseInt(limit) 
    });

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(orders.length / limit),
        totalOrders: orders.length,
        hasNext: parseInt(page) < Math.ceil(orders.length / limit),
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', authenticateToken, validateUUID, async (req, res) => {
  try {
    const order = await Order.getById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user owns this order or is admin
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { 
      items, 
      shippingAddress, 
      contactInfo, 
      paymentMethod, 
      totalAmount, 
      cardData 
    } = req.body;

    // Validate required fields
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items are required' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    if (!contactInfo) {
      return res.status(400).json({ message: 'Contact information is required' });
    }

    if (!paymentMethod) {
      return res.status(400).json({ message: 'Payment method is required' });
    }

    // Validate payment method
    const validPaymentMethods = ['card', 'upi', 'cod', 'netbanking', 'wallet'];
    if (!validPaymentMethods.includes(paymentMethod)) {
      return res.status(400).json({ 
        message: 'Invalid payment method. Supported methods: card, upi, cod, netbanking, wallet' 
      });
    }

    // Validate shipping address
    const requiredAddressFields = ['firstName', 'lastName', 'address', 'city', 'state', 'zipCode', 'country'];
    for (const field of requiredAddressFields) {
      if (!shippingAddress[field]) {
        return res.status(400).json({ message: `${field} is required in shipping address` });
      }
    }

    // Validate contact info
    if (!contactInfo.email || !contactInfo.phone) {
      return res.status(400).json({ message: 'Email and phone are required in contact info' });
    }

    // Get product details and validate stock
    let calculatedTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.getById(item.productId);
      
      if (!product) {
        return res.status(400).json({ message: `Product ${item.productId} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}` 
        });
      }

      const itemTotal = product.price * item.quantity;
      calculatedTotal += itemTotal;

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
        total: itemTotal,
        productName: product.name,
        productImage: product.imageUrls?.[0] || ''
      });
    }

    // Validate total amount
    if (Math.abs(calculatedTotal - totalAmount) > 0.01) {
      return res.status(400).json({ 
        message: `Total amount mismatch. Calculated: ${calculatedTotal}, Provided: ${totalAmount}` 
      });
    }

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      items: orderItems,
      totalAmount: calculatedTotal,
      shippingAddress,
      contactInfo,
      paymentMethod,
      status: 'pending',
      paymentStatus: 'pending'
    });

    // Clear user's cart after successful order creation
    await CartItem.deleteByUserId(req.user.id);

    // Update product stock
    for (const item of items) {
      const product = await Product.getById(item.productId);
      await Product.update(item.productId, {
        stock: product.stock - item.quantity
      });
    }

    res.status(201).json({ 
      message: 'Order created successfully',
      order 
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (Admin only)
// @access  Private (Admin only)
router.put('/:id/status', authenticateToken, authorizeRoles(['admin']), validateUUID, async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.update(req.params.id, { status });
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ 
      message: 'Order status updated successfully',
      order 
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/admin/all
// @desc    Get all orders (Admin only)
// @access  Private (Admin only)
router.get('/admin/all', authenticateToken, authorizeRoles(['admin']), validatePagination, async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', userId = '' } = req.query;
    
    const orders = await Order.list({ 
      page: parseInt(page), 
      limit: parseInt(limit),
      status: status || undefined,
      userId: userId || undefined
    });

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(orders.length / limit),
        totalOrders: orders.length,
        hasNext: parseInt(page) < Math.ceil(orders.length / limit),
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/admin/stats
// @desc    Get order statistics (Admin only)
// @access  Private (Admin only)
router.get('/admin/stats', authenticateToken, authorizeRoles(['admin']), async (req, res) => {
  try {
    const stats = await Order.getOrderStats();
    res.json(stats);
  } catch (error) {
    console.error('Get order stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;