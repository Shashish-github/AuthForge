import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { canAccess } from '../../utils/rbac';

/**
 * PermissionGate component for conditionally rendering UI elements based on permissions
 * @param {Object} props - Component props
 * @param {string} props.resource - The resource being accessed
 * @param {string} props.action - The action being performed
 * @param {Object} props.resourceInstance - Optional specific resource instance for ownership checks
 * @param {React.ReactNode} props.children - Child components to render if permitted
 * @param {React.ReactNode} props.fallback - Optional fallback component to render if not permitted
 */
const PermissionGate = ({ 
  resource, 
  action, 
  resourceInstance = null, 
  children, 
  fallback = null 
}) => {
  const { user, isAuthenticated } = useContext(AuthContext);

  // Check if user has permission to access this resource/action
  const hasAccess = isAuthenticated && canAccess(user, resource, action, resourceInstance);

  return hasAccess ? children : fallback;
};

export default PermissionGate;