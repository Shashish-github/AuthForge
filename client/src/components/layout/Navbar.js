import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import PermissionGate from '../rbac/PermissionGate';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);

  const authLinks = (
    <ul>
      <li>
        <Link to="/dashboard">Dashboard</Link>
      </li>
      <li>
        <PermissionGate resource="posts" action="read">
          <Link to="/posts">Posts</Link>
        </PermissionGate>
      </li>
      <li>
        <PermissionGate resource="users" action="read">
          <Link to="/admin/users">User Management</Link>
        </PermissionGate>
      </li>
      <li>
        <a onClick={logout} href="#!">
          <span className="hide-sm">Logout</span>
        </a>
      </li>
    </ul>
  );

  const guestLinks = (
    <ul>
      <li>
        <Link to="/register">Register</Link>
      </li>
      <li>
        <Link to="/login">Login</Link>
      </li>
    </ul>
  );

  return (
    <nav className="navbar">
      <h1>
        <Link to="/">
          <i className="fas fa-lock"></i> AuthForge
        </Link>
      </h1>
      {isAuthenticated ? authLinks : guestLinks}
    </nav>
  );
};

export default Navbar;