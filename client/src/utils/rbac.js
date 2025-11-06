/**
 * Role-Based Access Control (RBAC) utility functions for the frontend
 */

// Permission matrix - defines what each role can do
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
 * Check if a user has permission to perform an action on a resource
 * @param {Object} user - The user object with role
 * @param {string} resource - The resource being accessed
 * @param {string} action - The action being performed
 * @returns {boolean} - Whether the user has permission
 */
export const hasPermission = (user, resource, action) => {
  // If no user or no role, deny access
  if (!user || !user.role) {
    return false;
  }

  const role = user.role;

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
 * Check if a user is the owner of a resource
 * @param {Object} user - The user object
 * @param {Object} resource - The resource with author/owner field
 * @returns {boolean} - Whether the user is the owner
 */
export const isOwner = (user, resource) => {
  if (!user || !resource) {
    return false;
  }

  // Check if user is the author/owner of the resource
  return resource.author === user.id || 
         resource.author?._id === user.id || 
         resource.authorId === user.id;
};

/**
 * Check if a user can perform an action on a specific resource instance
 * Combines permission check with ownership check for certain roles
 * @param {Object} user - The user object with role
 * @param {string} resource - The resource type
 * @param {string} action - The action being performed
 * @param {Object} resourceInstance - The specific resource instance
 * @returns {boolean} - Whether the user can perform the action
 */
export const canAccess = (user, resource, action, resourceInstance = null) => {
  // Admin can do anything
  if (user?.role === 'admin') {
    return true;
  }

  // Check basic permission first
  const hasBasicPermission = hasPermission(user, resource, action);
  if (!hasBasicPermission) {
    return false;
  }

  // For editors, check ownership for update/delete actions
  if (user?.role === 'editor' && 
      (action === 'update' || action === 'delete') && 
      resourceInstance) {
    return isOwner(user, resourceInstance);
  }

  return true;
};

/**
 * Get all available roles
 * @returns {Array} - Array of role names
 */
export const getRoles = () => Object.keys(permissionMatrix);

/**
 * Get all permissions for a role
 * @param {string} role - The role to get permissions for
 * @returns {Array} - Array of permission objects {resource, action}
 */
export const getRolePermissions = (role) => {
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