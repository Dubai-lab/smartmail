import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminBlogService } from '../../../services/adminBlog';
import './blogAdmin.css';

interface Tag {
  id: string;
  name: string;
  slug: string;
  _count: {
    posts: number;
  };
}

const ManageTags = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [formData, setFormData] = useState({
    name: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    try {
      const data = await adminBlogService.getAllTags();
      setTags(data);
    } catch (error) {
      console.error('Error loading tags:', error);
      alert('Error loading tags. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingTag) {
        await adminBlogService.updateTag(editingTag.id, formData.name);
      } else {
        await adminBlogService.createTag(formData.name);
      }
      await loadTags();
      setShowCreateForm(false);
      setEditingTag(null);
      setFormData({ name: '' });
    } catch (error) {
      console.error('Error saving tag:', error);
      alert('Error saving tag. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (tag: Tag) => {
    setEditingTag(tag);
    setFormData({
      name: tag.name,
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this tag? This action cannot be undone.')) {
      return;
    }

    try {
      await adminBlogService.deleteTag(id);
      await loadTags();
    } catch (error) {
      console.error('Error deleting tag:', error);
      alert('Error deleting tag. Please try again.');
    }
  };

  const resetForm = () => {
    setShowCreateForm(false);
    setEditingTag(null);
    setFormData({ name: '' });
  };

  if (loading) {
    return (
      <div className="blog-admin-container">
        <div className="text-center py-8">
          <p className="text-gray-400">Loading tags...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-admin-container">
      <div className="blog-admin-header">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Manage Tags</h1>
          <p className="text-gray-400">Create and manage blog post tags.</p>
        </div>
        <div style={{display: 'flex', gap: '12px'}}>
          <Link to="/admin/posts" className="btn-secondary" style={{padding:'8px 12px', borderRadius:8, textDecoration:'none'}}>
            ← Back to posts
          </Link>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary"
            style={{padding:'8px 12px', borderRadius:8}}
          >
            + New Tag
          </button>
        </div>
      </div>

      {showCreateForm && (
        <div className="section-card" style={{marginBottom: '24px'}}>
          <h3 style={{color:'#fff', fontWeight:700, marginBottom:16}}>
            {editingTag ? 'Edit Tag' : 'Create New Tag'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid" style={{gap: 16, maxWidth: '400px'}}>
              <div>
                <label className="section-title">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="input"
                  placeholder="Tag name"
                />
              </div>
              <div style={{display: 'flex', gap: '12px'}}>
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn-secondary"
                  style={{flex: 1}}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                  style={{flex: 1, opacity: submitting ? 0.6 : 1}}
                >
                  {submitting ? 'Saving...' : (editingTag ? 'Update' : 'Create')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="section-card">
        <h3 style={{color:'#fff', fontWeight:700, marginBottom:16}}>Tags ({tags.length})</h3>
        {tags.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No tags found. Create your first tag above.</p>
        ) : (
          <div style={{display: 'flex', flexWrap: 'wrap', gap: '12px'}}>
            {tags.map((tag) => (
              <div
                key={tag.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  background: '#1a1d29',
                  border: '1px solid #2a2e3e',
                  borderRadius: '20px',
                  fontSize: '14px'
                }}
              >
                <span style={{color:'#fff'}}>{tag.name}</span>
                <span style={{color:'#6b7280', fontSize: '12px'}}>
                  ({tag._count.posts})
                </span>
                <div style={{display: 'flex', gap: '4px'}}>
                  <button
                    onClick={() => handleEdit(tag)}
                    style={{
                      padding: '2px 6px',
                      fontSize: '11px',
                      background: '#4f9cff',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(tag.id)}
                    style={{
                      padding: '2px 6px',
                      fontSize: '11px',
                      background: '#dc2626',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                    disabled={tag._count.posts > 0}
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageTags;
