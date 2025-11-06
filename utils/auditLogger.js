const AuditLog = require('../models/AuditLog');
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'audit-service' },
  transports: [
    new winston.transports.File({ filename: 'logs/audit.log' }),
    new winston.transports.Console()
  ],
});

/**
 * Log an audit event
 * @param {Object} params - Audit log parameters
 * @param {string} params.userId - ID of the user performing the action
 * @param {string} params.action - Action being performed
 * @param {string} params.resource - Resource being acted upon
 * @param {string} params.resourceId - ID of the specific resource (optional)
 * @param {Object} params.details - Additional details about the action (optional)
 * @param {Object} params.req - Express request object (optional)
 */
const logAuditEvent = async ({
  userId,
  action,
  resource,
  resourceId = null,
  details = null,
  req = null
}) => {
  try {
    const auditData = {
      user: userId,
      action,
      resource,
      resourceId,
      details,
      ipAddress: req ? req.ip || req.connection.remoteAddress : null,
      userAgent: req ? req.get('User-Agent') : null,
      requestId: req ? req.id : null
    };

    // Save to database
    const auditLog = new AuditLog(auditData);
    await auditLog.save();

    // Log to file/console
    logger.info('Audit Event', {
      ...auditData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Failed to log audit event:', error);
  }
};

/**
 * Middleware to automatically log API access
 */
const auditMiddleware = (action, resource) => {
  return (req, res, next) => {
    // Store original end function
    const originalEnd = res.end;

    // Override end function to log after response
    res.end = function(...args) {
      // Only log successful operations (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
        logAuditEvent({
          userId: req.user.id,
          action,
          resource,
          resourceId: req.params.id || null,
          details: {
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            body: action === 'create' || action === 'update' ? req.body : null
          },
          req
        });
      }

      // Call original end function
      originalEnd.apply(this, args);
    };

    next();
  };
};

/**
 * Get audit logs with filtering and pagination
 * @param {Object} filters - Filter criteria
 * @param {Object} options - Pagination and sorting options
 */
const getAuditLogs = async (filters = {}, options = {}) => {
  const {
    page = 1,
    limit = 50,
    sortBy = 'timestamp',
    sortOrder = 'desc'
  } = options;

  const skip = (page - 1) * limit;
  const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

  try {
    const logs = await AuditLog.find(filters)
      .populate('user', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await AuditLog.countDocuments(filters);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    logger.error('Failed to retrieve audit logs:', error);
    throw error;
  }
};

module.exports = {
  logAuditEvent,
  auditMiddleware,
  getAuditLogs
};