import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import PermissionGate from '../components/rbac/PermissionGate';

const PostDetail = () => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(`/api/posts/${id}`);
        setPost(res.data);
        setLoading(false);
      } catch (err) {
        toast.error('Error fetching post');
        navigate('/posts');
      }
    };

    fetchPost();
  }, [id, navigate]);

  const deletePost = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await axios.delete(`/api/posts/${id}`);
        toast.success('Post deleted');
        navigate('/posts');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error deleting post');
      }
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`/api/posts/${id}/comments`, { content: comment });
      setPost({ ...post, comments: [...post.comments, res.data] });
      setComment('');
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding comment');
    }
  };

  const deleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await axios.delete(`/api/posts/${id}/comments/${commentId}`);
        setPost({
          ...post,
          comments: post.comments.filter(c => c._id !== commentId)
        });
        toast.success('Comment deleted');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Error deleting comment');
      }
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="post-detail">
      <Link to="/posts" className="btn btn-secondary">
        Back to Posts
      </Link>
      
      <div className="card">
        <h1>{post.title}</h1>
        <p>
          <small>
            By {post.author.name} on {new Date(post.createdAt).toLocaleDateString()}
          </small>
        </p>
        <div className="post-content">
          {post.content.split('\n').map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        
        <div className="post-actions">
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
              onClick={deletePost} 
              className="btn btn-danger"
            >
              Delete
            </button>
          </PermissionGate>
        </div>
      </div>
      
      <div className="card">
        <h3>Comments</h3>
        <form onSubmit={addComment}>
          <div className="form-group">
            <textarea
              name="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              required
            ></textarea>
          </div>
          <button type="submit" className="btn btn-primary">
            Submit
          </button>
        </form>
        
        {post.comments.length === 0 ? (
          <p>No comments yet.</p>
        ) : (
          <div className="comments-list">
            {post.comments.map(comment => (
              <div className="comment" key={comment._id}>
                <p>
                  <strong>{comment.author.name}</strong> on {new Date(comment.createdAt).toLocaleDateString()}
                </p>
                <p>{comment.content}</p>
                
                <PermissionGate 
                  resource="comments" 
                  action="delete" 
                  ownershipCheck={comment.author._id === user?._id}
                >
                  <button 
                    onClick={() => deleteComment(comment._id)} 
                    className="btn btn-danger btn-sm"
                  >
                    Delete
                  </button>
                </PermissionGate>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostDetail;