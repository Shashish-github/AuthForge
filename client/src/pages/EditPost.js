import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const EditPost = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    status: 'published',
    tags: ''
  });
  const [loading, setLoading] = useState(true);
  
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await axios.get(`/api/posts/${id}`);
        const { title, content, status, tags } = res.data;
        
        setFormData({
          title,
          content,
          status,
          tags: tags.join(', ')
        });
        
        setLoading(false);
      } catch (err) {
        toast.error('Error fetching post');
        navigate('/posts');
      }
    };

    fetchPost();
  }, [id, navigate]);

  const { title, content, status, tags } = formData;

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    try {
      const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
      
      await axios.put(`/api/posts/${id}`, {
        title,
        content,
        status,
        tags: tagsArray
      });
      
      toast.success('Post updated successfully');
      navigate(`/posts/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating post');
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="edit-post">
      <h1>Edit Post</h1>
      <div className="card">
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              name="title"
              value={title}
              onChange={onChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="content">Content</label>
            <textarea
              name="content"
              value={content}
              onChange={onChange}
              rows="10"
              required
            ></textarea>
          </div>
          
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select name="status" value={status} onChange={onChange}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="tags">Tags (comma separated)</label>
            <input
              type="text"
              name="tags"
              value={tags}
              onChange={onChange}
              placeholder="tag1, tag2, tag3"
            />
          </div>
          
          <button type="submit" className="btn btn-primary">
            Update Post
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditPost;