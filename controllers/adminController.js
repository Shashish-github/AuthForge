const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { getAuditLogs, logAuditEvent } = require('../utils/auditLogger');
const { getRoles, getRolePermissions } = require('../config/permissions');

/**
 * @desc    Get dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalPosts,
      totalComments,
      recentUsers,
      recentPosts
    ] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Comment.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      Post.find().populate('author', 'name email').sort({ createdAt: -1 }).limit(5)
    ]);

    const usersByRole = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    const postsByStatus = await Post.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalPosts,
          totalComments,
          usersByRole,
          postsByStatus
        },
        recentActivity: {
          recentUsers,
          recentPosts
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all users with filtering and pagination
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      role,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter query
    let filter = {};
    if (role) {
      filter.role = role;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const users = await User.find(filter)
      .select('-password')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      data: users
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update user role
 * @route   PUT /api/admin/users/:id/role
 * @access  Private/Admin
 */
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    
    if (!['admin', 'editor', 'viewer'].includes(role)) {
      return res.status(400).json({
        error: 'Invalid role specified',
        requestId: req.id
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        requestId: req.id
      });
    }

    const oldRole = user.role;
    user.role = role;
    await user.save();

    // Log audit event
    await logAuditEvent({
      userId: req.user.id,
      action: 'update',
      resource: 'user_role',
      resourceId: user._id,
      details: { 
        oldRole,
        newRole: role,
        targetUser: user.email
      },
      req
    });

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        requestId: req.id
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        error: 'Cannot delete your own account',
        requestId: req.id
      });
    }

    // Log audit event before deletion
    await logAuditEvent({
      userId: req.user.id,
      action: 'delete',
      resource: 'user',
      resourceId: user._id,
      details: { 
        deletedUser: user.email,
        deletedUserRole: user.role
      },
      req
    });

    await user.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get audit logs
 * @route   GET /api/admin/audit-logs
 * @access  Private/Admin
 */
exports.getAuditLogs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 50,
      userId,
      action,
      resource,
      startDate,
      endDate,
      sortBy = 'timestamp',
      sortOrder = 'desc'
    } = req.query;

    // Build filter
    let filters = {};
    if (userId) filters.user = userId;
    if (action) filters.action = action;
    if (resource) filters.resource = resource;
    if (startDate || endDate) {
      filters.timestamp = {};
      if (startDate) filters.timestamp.$gte = new Date(startDate);
      if (endDate) filters.timestamp.$lte = new Date(endDate);
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder
    };

    const result = await getAuditLogs(filters, options);

    res.status(200).json({
      success: true,
      count: result.logs.length,
      pagination: result.pagination,
      data: result.logs
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get system information
 * @route   GET /api/admin/system-info
 * @access  Private/Admin
 */
exports.getSystemInfo = async (req, res, next) => {
  try {
    const systemInfo = {
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString()
    };

    res.status(200).json({
      success: true,
      data: systemInfo
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get role permissions matrix
 * @route   GET /api/admin/permissions
 * @access  Private/Admin
 */
exports.getPermissions = async (req, res, next) => {
  try {
    const roles = getRoles();
    const permissions = {};

    roles.forEach(role => {
      permissions[role] = getRolePermissions(role);
    });

    res.status(200).json({
      success: true,
      data: permissions
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all posts for admin management
 * @route   GET /api/admin/posts
 * @access  Private/Admin
 */
exports.getAllPosts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      author,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter query
    let filter = {};
    if (status) filter.status = status;
    if (author) filter.author = author;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const posts = await Post.find(filter)
      .populate('author', 'name email role')
      .populate('lastModifiedBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Post.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      },
      data: posts
    });
  } catch (err) {
    next(err);
  }
};