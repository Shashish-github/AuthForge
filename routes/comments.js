const express = require('express');
const { 
  getComment,
  updateComment, 
  deleteComment 
} = require('../controllers/commentController');
const { protect, can } = require('../middleware/auth');
const { 
  validateComment,
  validateObjectId,
  sanitizeInput 
} = require('../middleware/validation');
const { auditMiddleware } = require('../utils/auditLogger');

const router = express.Router();

// Apply input sanitization and protection to all routes
router.use(sanitizeInput);
router.use(protect);

// Get single comment
router.get(
  '/:id', 
  can('comments:read'),
  validateObjectId(),
  auditMiddleware('read', 'comment'),
  getComment
);

// Update comment - only author or admin
router.put(
  '/:id',
  can('comments:update'),
  validateObjectId(),
  validateComment,
  auditMiddleware('update', 'comment'),
  updateComment
);

// Delete comment - only author or admin
router.delete(
  '/:id', 
  can('comments:delete'),
  validateObjectId(),
  auditMiddleware('delete', 'comment'),
  deleteComment
);

module.exports = router;