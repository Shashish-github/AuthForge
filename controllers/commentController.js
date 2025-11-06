const Comment = require('../models/Comment');
const Post = require('../models/Post');
const { logAuditEvent } = require('../utils/auditLogger');

/**
 * @desc    Get comments for a post
 * @route   GET /api/posts/:postId/comments
 * @access  Private
 */
exports.getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    
    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
        requestId: req.id
      });
    }
    
    // Apply pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    
    const comments = await Comment.find({ post: postId })
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);
    
    const total = await Comment.countDocuments({ post: postId });
    
    res.status(200).json({
      success: true,
      count: comments.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: comments
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create comment
 * @route   POST /api/posts/:postId/comments
 * @access  Private
 */
exports.createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;
    
    // Check if post exists and is published (or user is admin/author)
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
        requestId: req.id
      });
    }
    
    // Only allow comments on published posts (unless admin or post author)
    if (post.status !== 'published' && 
        req.user.role !== 'admin' && 
        post.author.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Cannot comment on unpublished posts',
        requestId: req.id
      });
    }
    
    // Create comment
    const comment = new Comment({
      content,
      post: postId,
      author: req.user.id
    });
    
    await comment.save();
    await comment.populate('author', 'name email');
    
    // Log audit event
    await logAuditEvent({
      userId: req.user.id,
      action: 'create',
      resource: 'comment',
      resourceId: comment._id,
      details: { postId, content: content.substring(0, 100) },
      req
    });
    
    res.status(201).json({
      success: true,
      data: comment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update comment
 * @route   PUT /api/comments/:id
 * @access  Private (own comments only, or admin)
 */
exports.updateComment = async (req, res, next) => {
  try {
    let comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found',
        requestId: req.id
      });
    }
    
    // Check ownership - only author or admin can update
    if (req.user.role !== 'admin' && comment.author.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to update this comment',
        requestId: req.id
      });
    }
    
    const { content } = req.body;
    const oldContent = comment.content;
    
    // Update comment
    comment.content = content;
    comment.updatedAt = Date.now();
    
    await comment.save();
    await comment.populate('author', 'name email');
    
    // Log audit event
    await logAuditEvent({
      userId: req.user.id,
      action: 'update',
      resource: 'comment',
      resourceId: comment._id,
      details: { 
        oldContent: oldContent.substring(0, 100),
        newContent: content.substring(0, 100)
      },
      req
    });
    
    res.status(200).json({
      success: true,
      data: comment
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete comment
 * @route   DELETE /api/comments/:id
 * @access  Private (own comments only, or admin)
 */
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found',
        requestId: req.id
      });
    }
    
    // Check ownership - only author or admin can delete
    if (req.user.role !== 'admin' && comment.author.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to delete this comment',
        requestId: req.id
      });
    }
    
    // Log audit event before deletion
    await logAuditEvent({
      userId: req.user.id,
      action: 'delete',
      resource: 'comment',
      resourceId: comment._id,
      details: { 
        content: comment.content.substring(0, 100),
        postId: comment.post
      },
      req
    });
    
    await comment.deleteOne();
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single comment
 * @route   GET /api/comments/:id
 * @access  Private
 */
exports.getComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate('author', 'name email')
      .populate('post', 'title status');
    
    if (!comment) {
      return res.status(404).json({
        error: 'Comment not found',
        requestId: req.id
      });
    }
    
    res.status(200).json({
      success: true,
      data: comment
    });
  } catch (err) {
    next(err);
  }
};