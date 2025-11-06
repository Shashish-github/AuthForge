import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import PermissionGate from '../components/rbac/PermissionGate';

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await axios.get('/api/posts');
        setPosts(res.data.data);
        setLoading(false);
      } catch (err) {
        toast.error('Error fetching posts');
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const deletePost = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`/api/posts/${id}`);
        setPosts(posts.filter(post => post._id !== id));
        toast.success('Post deleted');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error deleting post');
      }
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="posts-page">
      <div className="posts-header">
        <h1>Posts</h1>
        <PermissionGate resource="posts" action="create">
          <Link to="/posts/create" className="btn btn-primary">
            Create New Post
          </Link>
        </PermissionGate>
      </div>

      {posts.length === 0 ? (
        <div className="card">
          <p>No posts found.</p>
        </div>
      ) : (
        posts.map(post => (
          <div className="card post-item" key={post._id}>
            <h3>{post.title}</h3>
            <p>
              <small>
                By {post.author.name} on {new Date(post.createdAt).toLocaleDateString()}
              </small>
            </p>
            <p>{post.content.substring(0, 150)}...</p>
            <div className="post-actions">
              <Link to={`/posts/${post._id}`} className="btn btn-secondary">
                View
              </Link>
              
              <PermissionGate 
                resource="posts" 
                action="update" 
                ownershipCheck={post.author._id === user?._id}
              >
                <Link to={`/posts/edit/${post._id}`} className="btn btn-primary">
                  Edit
                </Link>
              </PermissionGate>
              
              <PermissionGate 
                resource="posts" 
                action="delete" 
                ownershipCheck={post.author._id === user?._id}
              >
                <button 
                  onClick={() => deletePost(post._id)} 
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </PermissionGate>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Posts;