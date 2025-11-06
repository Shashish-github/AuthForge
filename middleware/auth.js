const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { hasPermission } = require('../config/permissions');
const { logAuditEvent } = require('../utils/auditLogger');

/**
 * Middleware to protect routes - verifies JWT token
 */
exports.protect = async (req, res, next) => {
  let token;

  // Get token from Authorization header or cookies
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.token) {
    token = req.cookies.token;
  }

  // Check if token exists
  if (!token) {
    return res.status(401).json({
      error: 'Not authorized to access this route',
      requestId: req.id
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database to ensure they still exist and get latest role
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        error: 'User no longer exists',
        requestId: req.id
      });
    }

    // Add user info to request object
    req.user = {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email
    };

    next();
  } catch (err) {
    let errorMessage = 'Not authorized to access this route';
    
    if (err.name === 'TokenExpiredError') {
      errorMessage = 'Token has expired';
    } else if (err.name === 'JsonWebTokenError') {
      errorMessage = 'Invalid token';
    }

    return res.status(401).json({
      error: errorMessage,
      requestId: req.id
    });
  }
};

/**
 * Middleware to check if user has required role
 * @param {string[]} roles - Array of allowed roles
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        error: 'Not authorized to access this route',
        requestId: req.id
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: `User role ${req.user.role} is not authorized to access this route`,
        requestId: req.id
      });
    }

    next();
  };
};

/**
 * Middleware to check if user has permission for a specific action on a resource
 * @param {string} resource - The resource being accessed
 * @param {string} action - The action being performed
 */
exports.checkPermission = (resource, action) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        error: 'Not authorized to access this route',
        requestId: req.id
      });
    }

    // Check if user's role has permission for this action on this resource
    if (!hasPermission(req.user.role, resource, action)) {
      return res.status(403).json({
        error: `You don't have permission to ${action} ${resource}`,
        requestId: req.id
      });
    }

    next();
  };
};

/**
 * Middleware to check if user is the owner of a resource or has admin role
 * @param {string} model - The model to check ownership against
 * @param {string} paramName - The parameter name in the request that contains the resource ID
 */
exports.checkOwnership = (model, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      // Admin can access any resource
      if (req.user.role === 'admin') {
        return next();
      }

      const resourceId = req.params[paramName];
      if (!resourceId) {
        return res.status(400).json({
          error: `Resource ID parameter '${paramName}' is required`,
          requestId: req.id
        });
      }

      // Get the model
      const Model = require(`../models/${model}`);
      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          error: `${model} not found`,
          requestId: req.id
        });
      }

      // Check if user is the owner (author) of the resource
      if (resource.author && resource.author.toString() !== req.user.id) {
        return res.status(403).json({
          error: 'Not authorized to access this resource',
          requestId: req.id
        });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
};

/**
 * Helper function to create a middleware that checks for a specific permission
 * @param {string} resource - The resource being accessed
 * @param {string} action - The action being performed
 */
exports.can = (permission) => {
  const [resource, action] = permission.split(':');
  return exports.checkPermission(resource, action);
};