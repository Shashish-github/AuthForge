import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const CreatePost = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    status: 'published',
    tags: ''
  });

  const { title, content, status, tags } = formData;
  const navigate = useNavigate();

  const onChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onSubmit = async e => {
    e.preventDefault();
    
    try {
      const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');
      
      await axios.post('/api/posts', {
        title,
        content,
        status,
        tags: tagsArray
      });
      
      toast.success('Post created successfully');
      navigate('/posts');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating post');
    }
  };

  return (
    <div className="create-post">
      <h1>Create New Post</h1>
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
            Create Post
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;