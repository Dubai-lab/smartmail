import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminBlogService } from '../../../services/adminBlog';
import './blogAdmin.css';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  _count: {
    posts: number;
  };
}

const ManageCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await adminBlogService.getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
      alert('Error loading categories. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingCategory) {
        await adminBlogService.updateCategory(editingCategory.id, formData.name, formData.description);
      } else {
        await adminBlogService.createCategory(formData.name, formData.description);
      }
      await loadCategories();
      setShowCreateForm(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '' });
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Error saving category. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
    });
    setShowCreateForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? This action cannot be undone.')) {
      return;
    }

    try {
      await adminBlogService.deleteCategory(id);
      await loadCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Error deleting category. Please try again.');
    }
  };

  const resetForm = () => {
    setShowCreateForm(false);
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
  };

  if (loading) {
    return (
      <div className="blog-admin-container">
        <div className="text-center py-8">
          <p className="text-gray-400">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-admin-container">
      <div className="blog-admin-header">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Manage Categories</h1>
          <p className="text-gray-400">Create and manage blog post categories.</p>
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
            + New Category
          </button>
        </div>
      </div>

      {showCreateForm && (
        <div className="section-card" style={{marginBottom: '24px'}}>
          <h3 style={{color:'#fff', fontWeight:700, marginBottom:16}}>
            {editingCategory ? 'Edit Category' : 'Create New Category'}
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
                  placeholder="Category name"
                />
              </div>
              <div>
                <label className="section-title">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="textarea"
                  placeholder="Optional description"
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
                  {submitting ? 'Saving...' : (editingCategory ? 'Update' : 'Create')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="section-card">
        <h3 style={{color:'#fff', fontWeight:700, marginBottom:16}}>Categories ({categories.length})</h3>
        {categories.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No categories found. Create your first category above.</p>
        ) : (
          <div className="grid" style={{gap: 12}}>
            {categories.map((category) => (
              <div
                key={category.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px',
                  background: '#1a1d29',
                  border: '1px solid #2a2e3e',
                  borderRadius: '8px'
                }}
              >
                <div>
                  <h4 style={{color:'#fff', fontWeight:600, marginBottom: '4px'}}>{category.name}</h4>
                  {category.description && (
                    <p style={{color:'#9ca3af', fontSize: '14px', marginBottom: '4px'}}>{category.description}</p>
                  )}
                  <p style={{color:'#6b7280', fontSize: '12px'}}>
                    {category._count.posts} post{category._count.posts !== 1 ? 's' : ''} • Slug: {category.slug}
                  </p>
                </div>
                <div style={{display: 'flex', gap: '8px'}}>
                  <button
                    onClick={() => handleEdit(category)}
                    className="btn-secondary"
                    style={{padding:'6px 12px', fontSize: '12px'}}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="btn-secondary"
                    style={{padding:'6px 12px', fontSize: '12px', background: '#dc2626', borderColor: '#dc2626'}}
                    disabled={category._count.posts > 0}
                  >
                    Delete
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

export default ManageCategories;
