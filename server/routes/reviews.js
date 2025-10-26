const express = require('express');
const Review = require('../models/Review');
const Product = require('../models/Product');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/reviews
// @desc    Get all reviews with filtering
// @access  Public
router.get('/', validatePagination, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      productId, 
      userId, 
      rating, 
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const reviews = await Review.list({
      page: parseInt(page),
      limit: parseInt(limit),
      productId: productId || undefined,
      userId: userId || undefined,
      rating: rating || undefined
    });

    // Sort reviews
    reviews.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'ASC') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedReviews = reviews.slice(startIndex, endIndex);

    res.json({
      reviews: paginatedReviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reviews.length / limit),
        totalReviews: reviews.length,
        hasNext: endIndex < reviews.length,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reviews/product/:productId
// @desc    Get reviews for a specific product
// @access  Public
router.get('/product/:productId', validateId, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const reviews = await Review.getByProductId(req.params.productId, {
      page: parseInt(page),
      limit: parseInt(limit)
    });

    // Get rating statistics
    const ratingStats = await Review.getProductRatingStats(req.params.productId);

    res.json({
      reviews,
      ratingStats,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(reviews.length / limit),
        totalReviews: reviews.length,
        hasNext: parseInt(page) < Math.ceil(reviews.length / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get product reviews error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/reviews/:id
// @desc    Get single review
// @access  Public
router.get('/:id', validateId, async (req, res) => {
  try {
    const review = await Review.getById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json({ review });
  } catch (error) {
    console.error('Get review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/reviews
// @desc    Create new review
// @access  Private
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body;

    if (!productId || !rating) {
      return res.status(400).json({ message: 'Product ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if product exists
    const product = await Product.getById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user already reviewed this product
    const existingReviews = await Review.getByUserId(req.user.id);
    const hasReviewed = existingReviews.some(review => 
      review.productId === productId && review.isActive
    );

    if (hasReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this product' });
    }

    const review = await Review.create({
      productId,
      userId: req.user.id,
      rating: parseInt(rating),
      title: title || '',
      comment: comment || ''
    });

    // Update product rating
    await Review.getProductRatingStats(productId);

    res.status(201).json({ 
      message: 'Review created successfully',
      review 
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update review
// @access  Private (Owner or Admin)
router.put('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const review = await Review.getById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns this review or is admin
    if (review.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { rating, title, comment } = req.body;

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const updatedReview = await Review.update(req.params.id, {
      rating: rating ? parseInt(rating) : undefined,
      title: title || undefined,
      comment: comment || undefined
    });

    // Update product rating if rating changed
    if (rating) {
      await Review.getProductRatingStats(review.productId);
    }

    res.json({ 
      message: 'Review updated successfully',
      review: updatedReview 
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete review
// @access  Private (Owner or Admin)
router.delete('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const review = await Review.getById(req.params.id);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if user owns this review or is admin
    if (review.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Review.delete(req.params.id);

    // Update product rating
    await Review.getProductRatingStats(review.productId);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;