const express = require('express');
const { 
  getPosts, 
  getPost, 
  createPost, 
  updatePost, 
  deletePost 
} = require('../controllers/postController');
const { 
  getComments, 
  createComment 
} = require('../controllers/commentController');
const { protect, can } = require('../middleware/auth');
const { 
  validatePost, 
  validateComment,
  validateObjectId,
  validatePagination,
  sanitizeInput 
} = require('../middleware/validation');
const { auditMiddleware } = require('../utils/auditLogger');

const router = express.Router();

// Apply input sanitization and protection to all routes
router.use(sanitizeInput);
router.use(protect);

// Get all posts - all authenticated users can view posts (with role-based filtering)
router.get(
  '/', 
  can('posts:read'),
  validatePagination,
  auditMiddleware('read', 'posts'),
  getPosts
);

// Get single post - all authenticated users can view posts (with role-based filtering)
router.get(
  '/:id', 
  can('posts:read'),
  validateObjectId(),
  auditMiddleware('read', 'post'),
  getPost
);

// Create post - admin and editor only
router.post(
  '/',
  can('posts:create'),
  validatePost,
  auditMiddleware('create', 'post'),
  createPost
);

// Update post - admin can update any, editor can update own
router.put(
  '/:id',
  can('posts:update'),
  validateObjectId(),
  validatePost,
  auditMiddleware('update', 'post'),
  updatePost
);

// Delete post - admin can delete any, editor can delete own
router.delete(
  '/:id', 
  can('posts:delete'),
  validateObjectId(),
  auditMiddleware('delete', 'post'),
  deletePost
);

// Comment routes
// Get comments for a post
router.get(
  '/:postId/comments',
  can('comments:read'),
  validateObjectId('postId'),
  validatePagination,
  auditMiddleware('read', 'comments'),
  getComments
);

// Create comment on a post
router.post(
  '/:postId/comments',
  can('comments:create'),
  validateObjectId('postId'),
  validateComment,
  auditMiddleware('create', 'comment'),
  createComment
);

module.exports = router;