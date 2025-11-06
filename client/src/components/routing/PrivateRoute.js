import { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { hasPermission } from '../../utils/rbac';

/**
 * PrivateRoute component for protecting routes based on authentication and permissions
 * @param {Object} props - Component props
 * @param {string} props.requiredPermission - Permission required to access this route (format: 'resource:action')
 */
const PrivateRoute = ({ requiredPermission }) => {
  const { isAuthenticated, loading, user } = useContext(AuthContext);

  // Check if user is authenticated and has required permission
  const checkAccess = () => {
    if (!isAuthenticated || !user) {
      return false;
    }

    // If no specific permission is required, just check authentication
    if (!requiredPermission) {
      return true;
    }

    // Check if user has the required permission
    const [resource, action] = requiredPermission.split(':');
    return hasPermission(user, resource, action);
  };

  if (loading) {
    // You could render a loading spinner here
    return <div>Loading...</div>;
  }

  return checkAccess() ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute;