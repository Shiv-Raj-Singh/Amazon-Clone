const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { RedisHelper, SessionManager } = require('../config/redis');
const { Logger } = require('../utils/logger');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    Logger.logMiddleware('authenticateToken', 'entry', { 
      path: req.path, 
      method: req.method,
      hasAuthHeader: !!req.headers['authorization']
    });
    
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      Logger.logMiddleware('authenticateToken', 'no_token', { path: req.path });
      return res.status(401).json({ message: 'Access token required' });
    }

    Logger.logMiddleware('authenticateToken', 'verify_token', { tokenLength: token.length });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    Logger.logDatabaseOperation('getById', 'Users', { userId: decoded.userId });
    // Get user from DynamoDB
    const user = await User.getById(decoded.userId);

    if (!user) {
      Logger.logMiddleware('authenticateToken', 'user_not_found', { userId: decoded.userId });
      return res.status(401).json({ message: 'Invalid token' });
    }
    
    if (!user.isActive) {
      Logger.logMiddleware('authenticateToken', 'user_inactive', { userId: decoded.userId });
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    Logger.logMiddleware('authenticateToken', 'success', { userId: user.id, role: user.role });
    req.user = user;
    next();
  } catch (error) {
    Logger.logMiddleware('authenticateToken', 'error', { 
      error: error.message, 
      errorName: error.name,
      path: req.path 
    });
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(500).json({ message: 'Token verification failed' });
  }
};

// Check if user is admin
const requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Admin access required' });
  }
};

// Check if user is admin or owner
const requireAdminOrOwner = (req, res, next) => {
  const userId = req.params.id || req.params.userId;
  if (req.user && (req.user.role === 'admin' || req.user.id === userId)) {
    next();
  } else {
    res.status(403).json({ message: 'Admin or owner access required' });
  }
};

// Authorize roles
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ message: 'Insufficient permissions' });
    }
  };
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.getById(decoded.userId);
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireAdminOrOwner,
  authorizeRoles,
  optionalAuth
};