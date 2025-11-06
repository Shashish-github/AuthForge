import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import PermissionGate from '../components/rbac/PermissionGate';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalPosts: 0,
    userPosts: 0,
    totalUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Get user's posts count with retry logic
        let userPosts = 0;
        let totalPosts = 0;
        let totalUsers = 0;

        // Fetch user posts with retry
        try {
          const userPostsRes = await axios.get('/api/posts?author=me');
          userPosts = userPostsRes.data.pagination?.total || 0;
        } catch (err) {
          console.error('Error fetching user posts:', err);
          if (err.response?.status !== 429) {
            throw err;
          }
        }
        
        // Get total posts count if user has permission
        if (user.role === 'admin' || user.role === 'editor') {
          try {
            const allPostsRes = await axios.get('/api/posts');
            totalPosts = allPostsRes.data.pagination?.total || 0;
          } catch (err) {
            console.error('Error fetching all posts:', err);
            if (err.response?.status !== 429) {
              // Don't throw, just log the error
              console.warn('Could not fetch total posts count');
            }
          }
          
          // Get users count if admin
          if (user.role === 'admin') {
            try {
              const usersRes = await axios.get('/api/users');
              totalUsers = usersRes.data.pagination?.total || 0;
            } catch (err) {
              console.error('Error fetching users:', err);
              if (err.response?.status !== 429) {
                console.warn('Could not fetch users count');
              }
            }
          }
        }
        
        setStats({
          totalPosts,
          userPosts,
          totalUsers
        });
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        const errorMessage = err.response?.status === 429 
          ? 'Too many requests. Please wait a moment and refresh the page.'
          : err.response?.data?.error || err.message || 'Failed to load dashboard data';
        
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    // Add a small delay to prevent immediate API calls
    const timer = setTimeout(fetchStats, 500);
    return () => clearTimeout(timer);
  }, [user]);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading">
          <h2>Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Welcome back, <strong>{user?.name}</strong>!</p>
          <div className="user-info">
            <span className={`role-badge role-${user?.role}`}>
              {user?.role?.toUpperCase()}
            </span>
          </div>
        </div>
        
        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
            <button 
              onClick={() => window.location.reload()} 
              className="btn btn-secondary"
              style={{ marginLeft: '1rem', padding: '0.5rem 1rem' }}
            >
              Retry
            </button>
          </div>
        )}
        
        <div className="dashboard-stats">
          <div className="card stat-card">
            <div className="stat-icon">📝</div>
            <h3>Your Posts</h3>
            <p className="large">{stats.userPosts}</p>
            <PermissionGate resource="posts" action="create">
              <Link to="/posts/create" className="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                Create New Post
              </Link>
            </PermissionGate>
          </div>

          <PermissionGate resource="posts" action="read">
            <div className="card stat-card">
              <div className="stat-icon">📚</div>
              <h3>All Posts</h3>
              <p className="large">{stats.totalPosts}</p>
              <Link to="/posts" className="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                View All Posts
              </Link>
            </div>
          </PermissionGate>

          <PermissionGate resource="users" action="read">
            <div className="card stat-card">
              <div className="stat-icon">👥</div>
              <h3>Users</h3>
              <p className="large">{stats.totalUsers}</p>
              <Link to="/admin/users" className="btn btn-primary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
                Manage Users
              </Link>
            </div>
          </PermissionGate>
        </div>

        <div className="card role-info-card">
          <div className="role-header">
            <h3>
              <span className="role-icon">
                {user?.role === 'admin' && '👑'}
                {user?.role === 'editor' && '✏️'}
                {user?.role === 'viewer' && '👁️'}
              </span>
              Your Role: {user?.role}
            </h3>
          </div>
          <p className="role-description">With this role, you have access to:</p>
          <ul className="permissions-list">
            {user?.role === 'admin' && (
              <>
                <li>Create, read, update, and delete all posts</li>
                <li>Manage all users and their roles</li>
                <li>Access all system features and settings</li>
                <li>View comprehensive audit logs</li>
                <li>System administration capabilities</li>
              </>
            )}
            {user?.role === 'editor' && (
              <>
                <li>Create new posts and content</li>
                <li>Edit and delete your own posts</li>
                <li>View all posts in the system</li>
                <li>Manage your own profile</li>
                <li>Comment on posts</li>
              </>
            )}
            {user?.role === 'viewer' && (
              <>
                <li>View all published posts</li>
                <li>Create and manage comments</li>
                <li>Update your own profile</li>
                <li>Access public content</li>
              </>
            )}
          </ul>
        </div>

        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <PermissionGate resource="posts" action="create">
              <Link to="/posts/create" className="action-card">
                <div className="action-icon">✍️</div>
                <div className="action-content">
                  <h4>Create Post</h4>
                  <p>Write a new blog post</p>
                </div>
              </Link>
            </PermissionGate>
            
            <PermissionGate resource="posts" action="read">
              <Link to="/posts" className="action-card">
                <div className="action-icon">📖</div>
                <div className="action-content">
                  <h4>Browse Posts</h4>
                  <p>View all available posts</p>
                </div>
              </Link>
            </PermissionGate>
            
            <PermissionGate resource="users" action="read">
              <Link to="/admin/users" className="action-card">
                <div className="action-icon">⚙️</div>
                <div className="action-content">
                  <h4>User Management</h4>
                  <p>Manage system users</p>
                </div>
              </Link>
            </PermissionGate>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;