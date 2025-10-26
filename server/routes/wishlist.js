const express = require('express');
const WishlistItem = require('../models/WishlistItem');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');
const { validateId } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const wishlistItems = await WishlistItem.getByUserId(req.user.id);
    
    // Get product details for each wishlist item
    const wishlistWithProducts = await Promise.all(
      wishlistItems.map(async (item) => {
        const product = await Product.getById(item.productId);
        return {
          ...item,
          product: product || null
        };
      })
    );

    res.json(wishlistWithProducts);
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/wishlist
// @desc    Add item to wishlist
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    // Check if product exists
    const product = await Product.getById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if item already exists in wishlist
    const existingItem = await WishlistItem.getByUserAndProduct(req.user.id, productId);
    
    if (existingItem) {
      return res.status(400).json({ message: 'Item already in wishlist' });
    }

    // Create new wishlist item
    const wishlistItem = await WishlistItem.create({
      userId: req.user.id,
      productId
    });
    
    res.status(201).json({
      message: 'Item added to wishlist successfully',
      item: wishlistItem
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/wishlist/:id
// @desc    Remove item from wishlist
// @access  Private
router.delete('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const wishlistItem = await WishlistItem.getById(req.params.id);
    
    if (!wishlistItem) {
      return res.status(404).json({ message: 'Wishlist item not found' });
    }

    if (wishlistItem.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await WishlistItem.delete(req.params.id);

    res.json({ message: 'Item removed from wishlist successfully' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/wishlist
// @desc    Clear entire wishlist
// @access  Private
router.delete('/', authenticateToken, async (req, res) => {
  try {
    await WishlistItem.deleteByUserId(req.user.id);

    res.json({ message: 'Wishlist cleared successfully' });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/wishlist/:id/move-to-cart
// @desc    Move wishlist item to cart
// @access  Private
router.post('/:id/move-to-cart', authenticateToken, validateId, async (req, res) => {
  try {
    const wishlistItem = await WishlistItem.getById(req.params.id);
    
    if (!wishlistItem) {
      return res.status(404).json({ message: 'Wishlist item not found' });
    }

    if (wishlistItem.userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get product details
    const product = await Product.getById(wishlistItem.productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if item already exists in cart
    const existingCartItem = await CartItem.getByUserAndProduct(req.user.id, wishlistItem.productId);
    
    if (existingCartItem) {
      // Update quantity
      await CartItem.update(existingCartItem.id, {
        quantity: existingCartItem.quantity + 1
      });
    } else {
      // Create new cart item
      await CartItem.create({
        userId: req.user.id,
        productId: wishlistItem.productId,
        quantity: 1,
        price: product.price
      });
    }

    // Remove from wishlist
    await WishlistItem.delete(req.params.id);

    res.json({ 
      message: 'Item moved to cart successfully',
      cartItem: existingCartItem || { productId: wishlistItem.productId, quantity: 1 }
    });
  } catch (error) {
    console.error('Move to cart error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;