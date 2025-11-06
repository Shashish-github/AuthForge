const express = require('express');
const { register, login, getMe, refreshToken, logout, healthCheck } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { 
  validateUserRegistration, 
  validateUserLogin, 
  sanitizeInput 
} = require('../middleware/validation');
const { auditMiddleware } = require('../utils/auditLogger');

const router = express.Router();

// Apply input sanitization to all routes
router.use(sanitizeInput);

// Register user
router.post(
  '/register',
  validateUserRegistration,
  auditMiddleware('register', 'user'),
  register
);

// Login user
router.post(
  '/login',
  validateUserLogin,
  auditMiddleware('login', 'user'),
  login
);

// Get current user
router.get('/me', protect, getMe);

// Refresh token
router.post('/refresh-token', refreshToken);

// Logout user
router.post('/logout', protect, auditMiddleware('logout', 'user'), logout);

// Health check
router.get('/health', healthCheck);

module.exports = router;