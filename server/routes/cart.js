const express = require('express');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');
const { validateId, validateUUID } = require('../middleware/validation');
const { Logger } = require('../utils/logger');

const router = express.Router();

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const cartItems = await CartItem.getByUserId(req.user.id);
    
    // Get product details for each cart item
    const cartWithProducts = await Promise.all(
      cartItems.map(async (item) => {
        const product = await Product.getById(item.productId);
        return {
          ...item,
          product: product || null
        };
      })
    );

    // Calculate totals
    const totalItems = cartWithProducts.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cartWithProducts.reduce((sum, item) => {
      return sum + (item.product ? item.product.price * item.quantity : 0);
    }, 0);

    res.json({
      items: cartWithProducts,
      totalItems,
      totalPrice: Math.round(totalPrice * 100) / 100
    });
  } catch (error) {
    console.error('Get cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/cart
// @desc    Add item to cart
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    Logger.logFunctionEntry('addToCart', { 
      userId: req.user.id, 
      productId: req.body.productId, 
      quantity: req.body.quantity 
    });
    
    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      Logger.logFunctionExit('addToCart', { success: false, reason: 'Product ID missing' });
      return res.status(400).json({ message: 'Product ID is required' });
    }

    Logger.logDatabaseOperation('getById', 'Products', { productId });
    // Check if product exists
    const product = await Product.getById(productId);
    if (!product) {
      Logger.logFunctionExit('addToCart', { success: false, reason: 'Product not found' });
      return res.status(404).json({ message: 'Product not found' });
    }

    Logger.logDatabaseOperation('getByUserAndProduct', 'CartItems', { userId: req.user.id, productId });
    // Check if item already exists in cart
    const existingItem = await CartItem.getByUserAndProduct(req.user.id, productId);
    
    if (existingItem) {
      Logger.logCartOperation('updateQuantity', req.user.id, productId, existingItem.quantity + parseInt(quantity));
      // Update quantity
      const updatedItem = await CartItem.update(existingItem.id, {
        quantity: existingItem.quantity + parseInt(quantity),
        price: product.price
      });
      
      Logger.logFunctionExit('addToCart', { success: true, action: 'updated', itemId: updatedItem.id });
      return res.json({
        message: 'Cart updated successfully',
        item: updatedItem
      });
    } else {
      Logger.logCartOperation('addNew', req.user.id, productId, parseInt(quantity));
      // Create new cart item
      const cartItem = await CartItem.create({
        userId: req.user.id,
        productId,
        quantity: parseInt(quantity),
        price: product.price
      });
      
      Logger.logFunctionExit('addToCart', { success: true, action: 'created', itemId: cartItem.id });
      return res.status(201).json({
        message: 'Item added to cart successfully',
        item: cartItem
      });
    }
  } catch (error) {
    Logger.logFunctionError('addToCart', error, { 
      userId: req.user.id, 
      productId: req.body.productId, 
      quantity: req.body.quantity 
    });
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/cart/:id
// @desc    Update cart item quantity
// @access  Private
router.put('/:id', authenticateToken, validateUUID, async (req, res) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }

    const cartItem = await CartItem.getById(req.params.id);
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    if (cartItem.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedItem = await CartItem.update(req.params.id, {
      quantity: parseInt(quantity)
    });

    res.json({
      message: 'Cart item updated successfully',
      item: updatedItem
    });
  } catch (error) {
    console.error('Update cart item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/cart/:id
// @desc    Remove item from cart
// @access  Private
router.delete('/:id', authenticateToken, validateUUID, async (req, res) => {
  try {
    const cartItem = await CartItem.getById(req.params.id);
    
    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    if (cartItem.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await CartItem.delete(req.params.id);

    res.json({ message: 'Item removed from cart successfully' });
  } catch (error) {
    console.error('Remove from cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/cart
// @desc    Clear entire cart
// @access  Private
router.delete('/', authenticateToken, async (req, res) => {
  try {
    await CartItem.deleteByUserId(req.user.id);

    res.json({ message: 'Cart cleared successfully' });
  } catch (error) {
    console.error('Clear cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;