const express = require('express');
const { 
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
  getAuditLogs,
  getSystemInfo,
  getPermissions,
  getAllPosts
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const { 
  validateObjectId,
  validatePagination,
  sanitizeInput 
} = require('../middleware/validation');
const { auditMiddleware } = require('../utils/auditLogger');

const router = express.Router();

// Apply input sanitization, protection and admin authorization to all routes
router.use(sanitizeInput);
router.use(protect);
router.use(authorize('admin'));

// Dashboard routes
router.get(
  '/dashboard',
  auditMiddleware('read', 'admin_dashboard'),
  getDashboardStats
);

// User management routes
router.get(
  '/users',
  validatePagination,
  auditMiddleware('read', 'admin_users'),
  getAllUsers
);

router.put(
  '/users/:id/role',
  validateObjectId(),
  auditMiddleware('update', 'admin_user_role'),
  updateUserRole
);

router.delete(
  '/users/:id',
  validateObjectId(),
  auditMiddleware('delete', 'admin_user'),
  deleteUser
);

// Post management routes
router.get(
  '/posts',
  validatePagination,
  auditMiddleware('read', 'admin_posts'),
  getAllPosts
);

// Audit and system routes
router.get(
  '/audit-logs',
  validatePagination,
  auditMiddleware('read', 'admin_audit_logs'),
  getAuditLogs
);

router.get(
  '/system-info',
  auditMiddleware('read', 'admin_system_info'),
  getSystemInfo
);

router.get(
  '/permissions',
  auditMiddleware('read', 'admin_permissions'),
  getPermissions
);

module.exports = router;