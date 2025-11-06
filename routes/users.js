const express = require('express');
const { 
  getUsers, 
  getUser, 
  createUser, 
  updateUser, 
  deleteUser, 
  updateProfile,
  changePassword 
} = require('../controllers/userController');
const { protect, can } = require('../middleware/auth');
const { 
  validateProfileUpdate, 
  validatePasswordChange, 
  validateAdminUserAction,
  validateObjectId,
  validatePagination,
  sanitizeInput 
} = require('../middleware/validation');
const { auditMiddleware } = require('../utils/auditLogger');

const router = express.Router();

// Apply input sanitization and protection to all routes
router.use(sanitizeInput);
router.use(protect);

// User profile routes - available to all authenticated users
router.put(
  '/profile', 
  validateProfileUpdate,
  auditMiddleware('update', 'user_profile'),
  updateProfile
);

router.put(
  '/password',
  validatePasswordChange,
  auditMiddleware('update', 'user_password'),
  changePassword
);

// Admin only routes
router.use(can('users:read')); // Require users:read permission for all routes below

// Get all users
router.get(
  '/', 
  validatePagination,
  auditMiddleware('read', 'users'),
  getUsers
);

// Get single user
router.get(
  '/:id', 
  validateObjectId(),
  auditMiddleware('read', 'user'),
  getUser
);

// Create user - admin only
router.post(
  '/',
  can('users:create'),
  validateAdminUserAction,
  auditMiddleware('create', 'user'),
  createUser
);

// Update user - admin only
router.put(
  '/:id', 
  can('users:update'),
  validateObjectId(),
  validateAdminUserAction,
  auditMiddleware('update', 'user'),
  updateUser
);

// Delete user - admin only
router.delete(
  '/:id', 
  can('users:delete'),
  validateObjectId(),
  auditMiddleware('delete', 'user'),
  deleteUser
);

module.exports = router;