/**
 * Permission Matrix Configuration
 * 
 * This file defines the permissions for each role in the system.
 * The matrix specifies which actions are allowed for each resource based on role.
 */

const permissionMatrix = {
  admin: {
    users: ['create', 'read', 'update', 'delete', 'manage'],
    roles: ['create', 'read', 'update', 'delete', 'manage'],
    permissions: ['create', 'read', 'update', 'delete', 'manage'],
    posts: ['create', 'read', 'update', 'delete', 'manage'],
    comments: ['create', 'read', 'update', 'delete', 'manage'],
    system: ['read', 'update', 'manage']
  },
  editor: {
    users: ['read'],
    roles: ['read'],
    permissions: ['read'],
    posts: ['create', 'read', 'update', 'delete'], // Can only update/delete own posts (enforced in middleware)
    comments: ['create', 'read', 'update', 'delete'], // Can only update/delete own comments
    system: []
  },
  viewer: {
    users: [],
    roles: [],
    permissions: [],
    posts: ['read'],
    comments: ['read', 'create'], // Can create comments but not edit/delete them
    system: []
  }
};

/**
 * Check if a role has permission to perform an action on a resource
 * @param {string} role - The role to check
 * @param {string} resource - The resource being accessed
 * @param {string} action - The action being performed
 * @returns {boolean} - Whether the role has permission
 */
const hasPermission = (role, resource, action) => {
  // If role doesn't exist in our matrix, deny access
  if (!permissionMatrix[role]) {
    return false;
  }

  // If resource doesn't exist for this role, deny access
  if (!permissionMatrix[role][resource]) {
    return false;
  }

  // Check if the action is allowed for this role and resource
  return permissionMatrix[role][resource].includes(action) || 
         permissionMatrix[role][resource].includes('manage');
};

/**
 * Get all permissions for a role
 * @param {string} role - The role to get permissions for
 * @returns {Array} - Array of permission objects {resource, action}
 */
const getRolePermissions = (role) => {
  if (!permissionMatrix[role]) {
    return [];
  }

  const permissions = [];
  
  Object.keys(permissionMatrix[role]).forEach(resource => {
    permissionMatrix[role][resource].forEach(action => {
      permissions.push({ resource, action });
    });
  });

  return permissions;
};

/**
 * Get all available roles
 * @returns {Array} - Array of role names
 */
const getRoles = () => Object.keys(permissionMatrix);

module.exports = {
  permissionMatrix,
  hasPermission,
  getRolePermissions,
  getRoles
};