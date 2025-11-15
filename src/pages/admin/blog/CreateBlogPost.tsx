import { useMemo, useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { adminBlogService } from '../../../services/adminBlog';
import './blogAdmin.css';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

interface Tag {
  id: string;
  name: string;
  slug: string;
}

const CreateBlogPost = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    coverImage: '',
    videoUrl: '',
    videoEmbed: '',
    status: 'DRAFT' as 'DRAFT' | 'PUBLISHED',
    categoryId: '',
    tagIds: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);

  useEffect(() => {
    const loadCategoriesAndTags = async () => {
      try {
        const [categoriesRes, tagsRes] = await Promise.all([
          adminBlogService.getAllCategories(),
          adminBlogService.getAllTags(),
        ]);
        setCategories(categoriesRes);
        setTags(tagsRes);
      } catch (error) {
        console.error('Error loading categories and tags:', error);
      } finally {
        setLoadingCategories(false);
        setLoadingTags(false);
      }
    };

    loadCategoriesAndTags();
  }, []);

  const statusBadgeClass = useMemo(() => (
    formData.status === 'PUBLISHED'
      ? 'bg-green-100 text-green-800'
      : 'bg-yellow-100 text-yellow-800'
  ), [formData.status]);

  const isValidUrl = (url?: string) => !!url && /^https?:\/\//i.test(url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await adminBlogService.createPost(formData);
      navigate('/admin/posts');
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Error creating post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="blog-admin-container">
      <div className="blog-admin-header">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">Create New Blog Post</h1>
          <p className="text-gray-400">Write your content and configure post settings.</p>
        </div>
        <Link to="/admin/posts" className="btn-secondary" style={{padding:'8px 12px', borderRadius:8, textDecoration:'none'}}>
          ← Back to posts
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="blog-admin-form">
        <div className="grid" style={{gap: 24}}>
          <div className="grid" style={{gap: 24}}>
            <div className="section-card">
              <label className="section-title">Post Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="Enter a compelling title for your blog post..."
                className="input"
              />
            </div>

            <div className="section-card">
              <label className="section-title">Post Excerpt</label>
              <textarea
                name="excerpt"
                value={formData.excerpt}
                onChange={handleChange}
                rows={4}
                placeholder="Write a short summary that will appear in blog listings..."
                className="textarea"
              />
            </div>

            <div className="section-card">
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12}}>
                <label className="section-title" style={{marginBottom:0}}>Post Content</label>
                <span style={{fontSize:12}} className="section-title">Markdown & HTML Supported</span>
              </div>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                rows={16}
                placeholder="Write your blog post content here. You can use Markdown formatting..."
                className="textarea"
                style={{fontFamily:'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'}}
              />
            </div>
          </div>

          <div className="grid" style={{gap: 24}}>
            <div className="section-card">
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16}}>
                <div>
                  <h3 style={{color:'#fff', fontWeight:700}}>Post Settings</h3>
                  <p style={{fontSize:12, color:'#9ca3af'}}>Configure visibility and organization</p>
                </div>
                <span className={`status-badge ${statusBadgeClass === 'bg-green-100 text-green-800' ? 'status-published' : 'status-draft'}`}>
                  {formData.status}
                </span>
              </div>
              <div className="grid" style={{gap: 16}}>
                <div>
                  <label className="section-title">Publication Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="select"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>

                <div>
                  <label className="section-title">Category</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    className="select"
                    disabled={loadingCategories}
                  >
                    <option value="">No category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {loadingCategories && <p style={{fontSize:12, color:'#9ca3af', marginTop:4}}>Loading categories...</p>}
                </div>

                <div>
                  <label className="section-title">Tags</label>
                  <select
                    multiple
                    name="tagIds"
                    value={formData.tagIds}
                    onChange={(e) => {
                      const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                      setFormData(prev => ({ ...prev, tagIds: selectedOptions }));
                    }}
                    className="select"
                    style={{height: '120px'}}
                    disabled={loadingTags}
                  >
                    {tags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                  <p style={{fontSize:12, color:'#9ca3af', marginTop:4}}>
                    Hold Ctrl/Cmd to select multiple tags
                    {loadingTags && ' (Loading tags...)'}
                  </p>
                </div>
              </div>
            </div>

            <div className="section-card">
              <h3 style={{color:'#fff', fontWeight:700, marginBottom:16}}>Media & Assets</h3>

              <div className="grid" style={{gap: 12}}>
                <div>
                  <label className="section-title">Cover Image URL</label>
                  <input
                    type="url"
                    name="coverImage"
                    value={formData.coverImage}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className="input"
                  />
                  {isValidUrl(formData.coverImage) && (
                    <div style={{marginTop:12, position:'relative'}}>
                      <img
                        src={formData.coverImage}
                        alt="Cover preview"
                        style={{width:'100%', height:192, objectFit:'cover', borderRadius:8, border:'1px solid #374151'}}
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="section-title">Video URL</label>
                  <input
                    type="url"
                    name="videoUrl"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    placeholder="https://youtube.com/watch?v=..."
                    className="input"
                  />
                </div>

                <div>
                  <label className="section-title">Video Embed Code</label>
                  <textarea
                    name="videoEmbed"
                    value={formData.videoEmbed}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Paste your video embed code here..."
                    className="textarea"
                    style={{fontFamily:'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'}}
                  />
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/admin/posts')}
                className="btn-secondary"
                style={{padding:'12px 16px', borderRadius:8, flex:1}}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{padding:'12px 16px', borderRadius:8, flex:1, opacity: loading ? .6 : 1}}
              >
                {loading ? 'Creating...' : 'Create Post'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateBlogPost;
