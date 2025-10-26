const express = require('express');
const { uploadSingle, uploadMultiple, uploadFields, handleUploadError, deleteFile, getFileUrl } = require('../middleware/upload');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/upload/single
// @desc    Upload single file
// @access  Private
router.post('/single', authenticateToken, uploadSingle('file'), handleUploadError, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const fileUrl = getFileUrl(req, req.file.filename, req.file.destination.split('uploads/')[1]);
    
    res.json({
      message: 'File uploaded successfully',
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: fileUrl,
        path: req.file.path
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'File upload failed' });
  }
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple files
// @access  Private
router.post('/multiple', authenticateToken, uploadMultiple('files', 10), handleUploadError, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    const files = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      mimetype: file.mimetype,
      url: getFileUrl(req, file.filename, file.destination.split('uploads/')[1]),
      path: file.path
    }));
    
    res.json({
      message: 'Files uploaded successfully',
      files: files,
      count: files.length
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Files upload failed' });
  }
});

// @route   POST /api/upload/product-images
// @desc    Upload product images
// @access  Private (Admin only)
router.post('/product-images', authenticateToken, requireAdmin, uploadMultiple('productImages', 10), handleUploadError, (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No images uploaded' });
    }

    const images = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: getFileUrl(req, file.filename, 'products'),
      path: file.path
    }));
    
    res.json({
      message: 'Product images uploaded successfully',
      images: images,
      count: images.length
    });
  } catch (error) {
    console.error('Product images upload error:', error);
    res.status(500).json({ message: 'Product images upload failed' });
  }
});

// @route   POST /api/upload/category-image
// @desc    Upload category image
// @access  Private (Admin only)
router.post('/category-image', authenticateToken, requireAdmin, uploadSingle('categoryImages'), handleUploadError, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    const image = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      url: getFileUrl(req, req.file.filename, 'categories'),
      path: req.file.path
    };
    
    res.json({
      message: 'Category image uploaded successfully',
      image: image
    });
  } catch (error) {
    console.error('Category image upload error:', error);
    res.status(500).json({ message: 'Category image upload failed' });
  }
});

// @route   POST /api/upload/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', authenticateToken, uploadSingle('userAvatars'), handleUploadError, (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    const avatar = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      url: getFileUrl(req, req.file.filename, 'avatars'),
      path: req.file.path
    };
    
    res.json({
      message: 'Avatar uploaded successfully',
      avatar: avatar
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ message: 'Avatar upload failed' });
  }
});

// @route   DELETE /api/upload/:filename
// @desc    Delete uploaded file
// @access  Private
router.delete('/:filename', authenticateToken, (req, res) => {
  try {
    const { filename } = req.params;
    const { subfolder } = req.query;
    
    let filePath;
    if (subfolder) {
      filePath = path.join(__dirname, '../uploads', subfolder, filename);
    } else {
      filePath = path.join(__dirname, '../uploads', filename);
    }
    
    const deleted = deleteFile(filePath);
    
    if (deleted) {
      res.json({ message: 'File deleted successfully' });
    } else {
      res.status(404).json({ message: 'File not found' });
    }
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({ message: 'File deletion failed' });
  }
});

module.exports = router;
