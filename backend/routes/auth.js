const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  registerAdmin,
  createAdmin,  // Add temporary admin creation
  getProfile,
  updateProfile,
  changePassword
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);
// router.post('/create-admin', createAdmin);  // Disabled for security

// Protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Admin only routes
router.post('/register-admin', protect, adminOnly, registerAdmin);

module.exports = router;