import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogService, type Post } from '../../services/blog';
import '../../styles/blog.css';

const CategoryPosts = () => {
  const { slug } = useParams<{ slug: string }>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categoryName, setCategoryName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      if (!slug) return;

      try {
        const [postsData, categoriesData] = await Promise.all([
          blogService.getPostsByCategory(slug),
          blogService.getCategories(),
        ]);

        setPosts(postsData);
        const category = categoriesData.find(cat => cat.slug === slug);
        setCategoryName(category?.name || slug);
      } catch (error) {
        console.error('Error fetching category posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [slug]);

  if (loading) {
    return (
      <div className="blog-container">
        <div className="blog-loading">Loading category posts...</div>
      </div>
    );
  }

  return (
    <div className="blog-container">
      <div className="container">
        <div className="mb-8">
          <h1>Category: {categoryName}</h1>
          <p>Posts in the {categoryName} category</p>
          <Link to="/blog" className="back-link">
            ← Back to Blog
          </Link>
        </div>

        {posts.length === 0 ? (
          <p>No posts found in this category yet.</p>
        ) : (
          <div className="blog-grid">
            {posts.map((post) => (
              <article key={post.id} className="blog-post">
                {post.coverImage && (
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="blog-post-image"
                  />
                )}
                <div className="blog-post-content">
                  <h2>
                    <Link to={`/blog/${post.slug}`} className="blog-post-title">
                      {post.title}
                    </Link>
                  </h2>
                  {post.excerpt && (
                    <p className="blog-post-excerpt">{post.excerpt}</p>
                  )}
                  <div className="blog-post-meta">
                    <span>By {post.author.name}</span>
                    {post.publishedAt && (
                      <>
                        <span className="mx-2">•</span>
                        <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                  {post.tags.length > 0 && (
                    <div className="blog-post-tags">
                      {post.tags.map((tagRelation) => (
                        <Link
                          key={tagRelation.tag.id}
                          to={`/blog/tag/${tagRelation.tag.slug}`}
                          className="blog-tag"
                        >
                          {tagRelation.tag.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPosts;
