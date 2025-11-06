const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { logAuditEvent } = require('../utils/auditLogger');

/**
 * @desc    Get all posts with role-based filtering
 * @route   GET /api/posts
 * @access  Private
 */
exports.getPosts = async (req, res, next) => {
  try {
    let query = {};
    
    // Handle author=me query parameter
    if (req.query.author === 'me') {
      query.author = req.user.id;
    } else {
      // Apply role-based filtering
      // Admin can see all posts
      // Editor can see all published posts and their own drafts/archived posts
      // Viewer can only see published posts
      if (req.user.role === 'editor') {
        query = {
          $or: [
            { status: 'published' },
            { author: req.user.id }
          ]
        };
      } else if (req.user.role === 'viewer') {
        query = { status: 'published' };
      }
    }
    
    // Apply pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    
    const posts = await Post.find(query)
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);
    
    const total = await Post.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: posts
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single post with ownership check
 * @route   GET /api/posts/:id
 * @access  Private
 */
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name email');
    
    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
        requestId: req.id
      });
    }
    
    // Check if user has permission to view this post
    // Admin can view any post
    // Editor can view published posts and their own drafts/archived
    // Viewer can only view published posts
    if (req.user.role !== 'admin') {
      if (post.status !== 'published' && 
          (req.user.role === 'viewer' || 
          (req.user.role === 'editor' && post.author._id.toString() !== req.user.id))) {
        return res.status(403).json({
          error: 'Not authorized to access this post',
          requestId: req.id
        });
      }
    }
    
    res.status(200).json({
      success: true,
      data: post
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create post
 * @route   POST /api/posts
 * @access  Private/Admin/Editor
 */
exports.createPost = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  
  try {
    const { title, content, status, tags } = req.body;
    
    // Create post
    const post = new Post({
      title,
      content,
      author: req.user.id,
      status,
      tags,
      lastModifiedBy: req.user.id
    });
    
    await post.save();
    
    res.status(201).json({
      success: true,
      data: post
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update post with ownership check
 * @route   PUT /api/posts/:id
 * @access  Private/Admin/Editor(own)
 */
exports.updatePost = async (req, res, next) => {
  try {
    let post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
        requestId: req.id
      });
    }
    
    // Check ownership - Editor can only update their own posts
    if (req.user.role === 'editor' && post.author.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to update this post',
        requestId: req.id
      });
    }
    
    const { title, content, status, tags } = req.body;
    
    // Update fields
    if (title) post.title = title;
    if (content) post.content = content;
    if (status) post.status = status;
    if (tags) post.tags = tags;
    
    // Track who modified the post
    post.lastModifiedBy = req.user.id;
    post.updatedAt = Date.now();
    
    await post.save();
    
    res.status(200).json({
      success: true,
      data: post
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete post with ownership check
 * @route   DELETE /api/posts/:id
 * @access  Private/Admin/Editor(own)
 */
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
        requestId: req.id
      });
    }
    
    // Check ownership - Editor can only delete their own posts
    if (req.user.role === 'editor' && post.author.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Not authorized to delete this post',
        requestId: req.id
      });
    }
    
    await post.deleteOne();
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};