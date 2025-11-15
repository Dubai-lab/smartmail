import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

// Types matching the adminBlogService.getAllPosts response used in this component
type PostTagJoin = { tag: { id: string } };
type AdminPost = {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  coverImage: string | null;
  videoUrl: string | null;
  videoEmbed: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  categoryId: string | null;
  tags?: PostTagJoin[];
};

const EditBlogPost = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    coverImage: '',
    videoUrl: '',
    videoEmbed: '',
    status: 'DRAFT' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
    categoryId: '',
    tagIds: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      try {
        // Fetch post data and categories/tags in parallel
        const [postsRes, categoriesRes, tagsRes] = await Promise.all([
          adminBlogService.getAllPosts(),
          adminBlogService.getAllCategories(),
          adminBlogService.getAllTags(),
        ]);

        const posts = postsRes as AdminPost[];
        const post = posts.find((p: AdminPost) => p.id === id);

        if (post) {
          setFormData({
            title: post.title,
            content: post.content,
            excerpt: post.excerpt || '',
            coverImage: post.coverImage || '',
            videoUrl: post.videoUrl || '',
            videoEmbed: post.videoEmbed || '',
            status: post.status as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
            categoryId: post.categoryId || '',
            tagIds: post.tags?.map((t: PostTagJoin) => t.tag.id) || [],
          });
        }

        setCategories(categoriesRes);
        setTags(tagsRes);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setFetchLoading(false);
        setLoadingCategories(false);
        setLoadingTags(false);
      }
    };

    fetchData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setLoading(true);

    try {
      await adminBlogService.updatePost(id, formData);
      navigate('/admin/posts');
    } catch (error) {
      console.error('Error updating post:', error);
      alert('Error updating post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (fetchLoading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="blog-admin-container">
      <div className="blog-admin-header">
        <h1 className="text-2xl font-bold text-white">Edit Blog Post</h1>
      </div>

      <form onSubmit={handleSubmit} className="blog-admin-form">
        <div className="grid" style={{gap: 16}}>
          <div className="section-card">
            <label className="section-title">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="input"
            />
          </div>

          <div className="section-card">
            <label className="section-title">Excerpt</label>
            <textarea
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              rows={3}
              className="textarea"
            />
          </div>

          <div className="section-card">
            <label className="section-title">Content</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows={10}
              className="textarea"
            />
          </div>

          <div className="grid grid-2">
            <div className="section-card">
              <label className="section-title">Cover Image URL</label>
              <input
                type="url"
                name="coverImage"
                value={formData.coverImage}
                onChange={handleChange}
                className="input"
              />
            </div>

            <div className="section-card">
              <label className="section-title">Video URL</label>
              <input
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>

          <div className="section-card">
            <label className="section-title">Video Embed Code</label>
            <textarea
              name="videoEmbed"
              value={formData.videoEmbed}
              onChange={handleChange}
              rows={3}
              className="textarea"
            />
          </div>

          <div className="grid grid-2">
            <div className="section-card">
              <label className="section-title">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="select"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="section-card">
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
          </div>

          <div className="section-card">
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

        <div className="form-actions" style={{marginTop: 16}}>
          <button
            type="button"
            onClick={() => navigate('/admin/posts')}
            className="btn-secondary"
            style={{padding:'10px 14px', borderRadius:8}}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{padding:'10px 14px', borderRadius:8, opacity: loading ? .6 : 1}}
          >
            {loading ? 'Updating...' : 'Update Post'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditBlogPost;
