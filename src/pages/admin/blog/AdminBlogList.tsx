import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminBlogService } from '../../../services/adminBlog';
import './blogAdmin.css';

interface Post {
  id: string;
  title: string;
  slug: string;
  status: string;
  author: { name: string };
  category?: { name: string };
  publishedAt?: string;
  createdAt: string;
  _count: { comments: number };
}

const AdminBlogList = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const data = await adminBlogService.getAllPosts();
      setPosts(data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await adminBlogService.deletePost(id);
        setPosts(posts.filter(post => post.id !== id));
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await adminBlogService.publishPost(id);
      fetchPosts(); // Refresh the list
    } catch (error) {
      console.error('Error publishing post:', error);
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="blog-admin-container">
      <div className="blog-admin-header">
        <div>
          <h1 className="text-2xl font-bold text-white">Blog Posts</h1>
          <p className="text-gray-400 text-sm">Manage your blog content</p>
        </div>
        <div style={{display: 'flex', gap: '12px'}}>
          <Link to="/admin/categories" className="btn-secondary" style={{padding:'10px 14px', borderRadius:8, textDecoration:'none'}}>
            Manage Categories
          </Link>
          <Link to="/admin/tags" className="btn-secondary" style={{padding:'10px 14px', borderRadius:8, textDecoration:'none'}}>
            Manage Tags
          </Link>
          <Link to="/admin/posts/create" className="btn-primary" style={{padding:'10px 14px', borderRadius:8, textDecoration:'none'}}>
            Create New Post
          </Link>
        </div>
      </div>

      {posts.length === 0 ? (
        <p className="text-gray-300">No blog posts found.</p>
      ) : (
        <table className="admin-blog-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Category</th>
              <th>Author</th>
              <th>Published</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <div className="font-medium">
                    {post.title}
                  </div>
                  <div className="text-sm opacity-70">
                    {post.slug}
                  </div>
                </td>
                <td>
                  <span className={`status-badge ${
                    post.status === 'PUBLISHED'
                      ? 'status-published'
                      : post.status === 'DRAFT'
                      ? 'status-draft'
                      : 'status-archived'
                  }`}>
                    {post.status}
                  </span>
                </td>
                <td>{post.category?.name || 'Uncategorized'}</td>
                <td>{post.author.name}</td>
                <td>
                  {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : 'Not published'}
                </td>
                <td>
                  <div className="admin-actions">
                    <Link to={`/admin/posts/${post.id}`} className="btn-edit">
                      Edit
                    </Link>
                    {post.status === 'DRAFT' && (
                      <button onClick={() => handlePublish(post.id)} className="btn-publish">
                        Publish
                      </button>
                    )}
                    <button onClick={() => handleDelete(post.id)} className="btn-delete">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminBlogList;
