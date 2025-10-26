const express = require('express');
const Product = require('../models/Product');
const ProductService = require('../services/ProductService');
const { authenticateToken, authorizeRoles, optionalAuth } = require('../middleware/auth');
const { validateProduct, validateId, validatePagination } = require('../middleware/validation');
const { Logger } = require('../utils/logger');

const router = express.Router();

// @route   GET /api/products
// @desc    Get all products with filtering
// @access  Public
router.get('/', optionalAuth, validatePagination, async (req, res) => {
  try {
    Logger.logFunctionEntry('getProducts', req.query);
    
    const { 
      page = 1, 
      limit = 12, 
      search = '', 
      category = '', 
      minPrice = '', 
      maxPrice = '', 
      brand = '',
      featured = '',
      rating = '', 
      sortBy = 'createdAt', 
      sortOrder = 'DESC' 
    } = req.query;

    const filters = {
      category: category || undefined,
      search: search || undefined,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      brand: brand || undefined,
      featured: featured === 'true' ? true : undefined,
      limit: parseInt(limit),
      page: parseInt(page)
    };

    const products = await ProductService.getProducts(filters);
    
    // Apply pagination
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedProducts = products.slice(startIndex, endIndex);
    
    const totalPages = Math.ceil(products.length / parseInt(limit));

    Logger.logFunctionExit('getProducts', { 
      totalProducts: products.length, 
      returnedProducts: paginatedProducts.length,
      page: parseInt(page),
      totalPages 
    });
    
    res.json({
      products: paginatedProducts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: totalPages,
        totalProducts: products.length,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    Logger.logFunctionError('getProducts', error, req.query);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/products/initialize
// @desc    Initialize products from public APIs
// @access  Private (Admin only)
router.post('/initialize', authenticateToken, authorizeRoles(['admin']), async (req, res) => {
  try {
    Logger.logFunctionEntry('initializeProducts');
    
    const result = await ProductService.fetchAndStoreProducts();
    
    Logger.logFunctionExit('initializeProducts', result);
    
    res.json({
      message: 'Products initialized successfully',
      ...result
    });
  } catch (error) {
    Logger.logFunctionError('initializeProducts', error);
    res.status(500).json({ message: 'Failed to initialize products' });
  }
});

// @route   GET /api/products/featured
// @desc    Get featured products
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    Logger.logFunctionEntry('getFeaturedProducts');
    
    const products = await ProductService.getProducts({ featured: true, limit: 8 });
    
    Logger.logFunctionExit('getFeaturedProducts', { count: products.length });
    
    res.json({ products });
  } catch (error) {
    Logger.logFunctionError('getFeaturedProducts', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/search
// @desc    Search products
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { q: query, limit = 12, page = 1 } = req.query;
    
    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const result = await Product.search(query, { limit: parseInt(limit), page: parseInt(page) });
    
    res.json({
      products: result.products,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalProducts: result.total,
        hasNext: result.page < result.totalPages,
        hasPrev: result.page > 1
      }
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/products/:id
// @desc    Get single product
// @access  Public
router.get('/:id', validateId, async (req, res) => {
  try {
    Logger.logFunctionEntry('getProductById', { productId: req.params.id });
    
    const product = await ProductService.getProductById(req.params.id);
    
    if (!product) {
      Logger.logFunctionExit('getProductById', { success: false, reason: 'not_found' });
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment view count for analytics
    await ProductService.incrementViewCount(req.params.id);

    // Get related products (same category)
    const relatedProducts = await ProductService.getProducts({ 
      category: product.category,
      limit: 5 
    });
    
    const filteredRelated = relatedProducts
      .filter(p => p.id !== product.id)
      .slice(0, 4);

    Logger.logFunctionExit('getProductById', { 
      success: true, 
      productId: req.params.id,
      relatedCount: filteredRelated.length 
    });
    
    res.json({
      product,
      relatedProducts: filteredRelated
    });
  } catch (error) {
    Logger.logFunctionError('getProductById', error, { productId: req.params.id });
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/products
// @desc    Create new product
// @access  Private (Admin only)
router.post('/', authenticateToken, authorizeRoles(['admin']), validateProduct, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/products/:id
// @desc    Update product
// @access  Private (Admin only)
router.put('/:id', authenticateToken, authorizeRoles(['admin']), validateId, async (req, res) => {
  try {
    const product = await Product.update(req.params.id, req.body);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/products/:id
// @desc    Delete product
// @access  Private (Admin only)
router.delete('/:id', authenticateToken, authorizeRoles(['admin']), validateId, async (req, res) => {
  try {
    const success = await Product.delete(req.params.id);
    
    if (!success) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;