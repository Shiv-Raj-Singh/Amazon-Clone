const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { RedisHelper, SessionManager } = require("../config/redis");
const { validateUser, validateLogin } = require("../middleware/validation");
const { authenticateToken } = require("../middleware/auth");
const { upload } = require("../middleware/upload");
const bcrypt = require("bcryptjs");
const { Logger } = require("../utils/logger");

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post("/register", validateUser, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.getByEmail(email);
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

    // Create user
    const newUser = await User.create({ name, email, password });

    // Generate token
    const token = generateToken(newUser.id);

    // Store session in Redis
    await SessionManager.createSession(newUser.id, {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: newUser,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post("/login", validateLogin, async (req, res) => {
  try {
    Logger.logFunctionEntry('login', { email: req.body.email });
    
    const { email, password } = req.body;
    
    Logger.logDatabaseOperation('query', 'Users', { email });
    // Find user by email
    const user = await User.getByEmail(email);
    
    if (!user || !user.isActive) {
      Logger.logAuthentication('login', null, false);
      Logger.logFunctionExit('login', { success: false, reason: 'User not found or inactive' });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    Logger.logDatabaseOperation('verifyPassword', 'Users', { userId: user.id });
    // Check password
    const isPasswordValid = await User.verifyPassword(
      password,
      user.password
    );
    if (!isPasswordValid) {
      Logger.logAuthentication('login', user.id, false);
      Logger.logFunctionExit('login', { success: false, reason: 'Invalid password' });
      return res.status(401).json({ message: "Invalid credentials" });
    }

    Logger.logFunctionEntry('generateToken', { userId: user.id });
    // Generate token
    const token = generateToken(user.id);
    Logger.logFunctionExit('generateToken', { tokenGenerated: true });

    Logger.logFunctionEntry('createSession', { userId: user.id });
    // Store session in Redis
    await SessionManager.createSession(user.id, {
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    Logger.logFunctionExit('createSession', { sessionCreated: true });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    Logger.logAuthentication('login', user.id, true);
    Logger.logFunctionExit('login', { success: true, userId: user.id });

    res.json({
      message: "Login successful",
      token,
      user: userWithoutPassword,
    });
  } catch (error) {
    Logger.logFunctionError('login', error, { email: req.body.email });
    res.status(500).json({ message: "Server error during login" });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.getById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put("/profile", authenticateToken, async (req, res) => {
  try {
    const { name, phone, address, city, state, zipCode, country } = req.body;

    const updatedUser = await User.update(req.user.id, {
      name,
      phone,
      address,
      city,
      state,
      zipCode,
      country
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    res.json({
      message: "Profile updated successfully",
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/upload-avatar
// @desc    Upload user avatar
// @access  Private
router.post("/upload-avatar", authenticateToken, upload.single('avatar'), async (req, res) => {
  try {
    Logger.logFunctionEntry('uploadAvatar', { userId: req.user.id });
    
    if (!req.file) {
      Logger.logFunctionExit('uploadAvatar', { success: false, reason: 'No file uploaded' });
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Get the S3 URL from the uploaded file
    const avatarUrl = req.file.location;
    Logger.logFileUpload('avatar', req.user.id, req.file.originalname, req.file.size);

    Logger.logDatabaseOperation('update', 'Users', { userId: req.user.id, field: 'avatar' });
    // Update user with avatar URL
    const updatedUser = await User.update(req.user.id, {
      avatar: avatarUrl
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    Logger.logFunctionExit('uploadAvatar', { success: true, userId: req.user.id, avatarUrl });

    res.json({
      message: "Avatar uploaded successfully",
      user: userWithoutPassword,
      avatarUrl: avatarUrl
    });
  } catch (error) {
    Logger.logFunctionError('uploadAvatar', error, { userId: req.user.id });
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/set-default-avatar
// @desc    Set a default avatar for user
// @access  Private
router.post("/set-default-avatar", authenticateToken, async (req, res) => {
  try {
    Logger.logFunctionEntry('setDefaultAvatar', { userId: req.user.id });
    
    // Generate a default avatar URL using a service like Gravatar or a random avatar
    const defaultAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(req.user.name)}&background=random&color=fff&size=200`;
    
    Logger.logDatabaseOperation('update', 'Users', { userId: req.user.id, field: 'avatar' });
    // Update user with default avatar URL
    const updatedUser = await User.update(req.user.id, {
      avatar: defaultAvatarUrl
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = updatedUser;

    Logger.logFunctionExit('setDefaultAvatar', { success: true, userId: req.user.id, avatarUrl: defaultAvatarUrl });

    res.json({
      message: "Default avatar set successfully",
      user: userWithoutPassword,
      avatarUrl: defaultAvatarUrl
    });
  } catch (error) {
    Logger.logFunctionError('setDefaultAvatar', error, { userId: req.user.id });
    res.status(500).json({ message: "Server error" });
  }
});

// @route   PUT /api/auth/change-password
// @desc    Change user password
// @access  Private
router.put("/change-password", authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "New password must be at least 6 characters long" });
    }

    // Get current user
    const user = await User.getById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify current password
    const isCurrentPasswordValid = await User.verifyPassword(
      currentPassword,
      user.password
    );
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    // Update password
    await User.changePassword(req.user.id, newPassword);

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/refresh
// @desc    Refresh JWT token
// @access  Private
router.post("/refresh", authenticateToken, async (req, res) => {
  try {
    const newToken = generateToken(req.user.id);
    res.json({ token: newToken });
  } catch (error) {
    console.error("Token refresh error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
