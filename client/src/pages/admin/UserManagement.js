import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'viewer'
  });
  const [editMode, setEditMode] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);

  const { name, email, password, role } = formData;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data.data);
      setLoading(false);
    } catch (err) {
      toast.error('Error fetching users');
      setLoading(false);
    }
  };

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    try {
      if (editMode) {
        // Update user
        const updateData = { name, role };
        if (password) updateData.password = password;
        
        await axios.put(`/api/users/${currentUserId}`, updateData);
        toast.success('User updated successfully');
      } else {
        // Create user
        await axios.post('/api/users', formData);
        toast.success('User created successfully');
      }
      
      // Reset form and fetch updated users
      resetForm();
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error processing user');
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/api/users/${id}`);
        setUsers(users.filter(user => user._id !== id));
        toast.success('User deleted');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const editUser = (user) => {
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role
    });
    setEditMode(true);
    setCurrentUserId(user._id);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'viewer'
    });
    setEditMode(false);
    setCurrentUserId(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="user-management">
      <h1>User Management</h1>
      
      <div className="card">
        <h2>{editMode ? 'Edit User' : 'Create New User'}</h2>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              name="name"
              value={name}
              onChange={onChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              name="email"
              value={email}
              onChange={onChange}
              required={!editMode}
              disabled={editMode}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">
              {editMode ? 'New Password (leave blank to keep current)' : 'Password'}
            </label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={onChange}
              required={!editMode}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="role">Role</label>
            <select name="role" value={role} onChange={onChange}>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editMode ? 'Update User' : 'Create User'}
            </button>
            
            {editMode && (
              <button 
                type="button" 
                onClick={resetForm} 
                className="btn btn-secondary"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
      
      <div className="card">
        <h2>Users</h2>
        <table className="user-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <button 
                    onClick={() => editUser(user)} 
                    className="btn btn-primary btn-sm"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => deleteUser(user._id)} 
                    className="btn btn-danger btn-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;