import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogService, type Post } from '../../services/blog';
import '../../styles/blog.css';

const TagPosts = () => {
  const { slug } = useParams<{ slug: string }>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [tagName, setTagName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      if (!slug) return;

      try {
        const [postsData, tagsData] = await Promise.all([
          blogService.getPostsByTag(slug),
          blogService.getTags(),
        ]);

        setPosts(postsData);
        const tag = tagsData.find(t => t.slug === slug);
        setTagName(tag?.name || slug);
      } catch (error) {
        console.error('Error fetching tag posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [slug]);

  if (loading) {
    return (
      <div className="blog-container">
        <div className="blog-loading">Loading tag posts...</div>
      </div>
    );
  }

  return (
    <div className="blog-container">
      <div className="container">
        <div className="mb-8">
          <h1>Tag: {tagName}</h1>
          <p>Posts tagged with "{tagName}"</p>
          <Link to="/blog" className="back-link">
            ← Back to Blog
          </Link>
        </div>

        {posts.length === 0 ? (
          <p>No posts found with this tag yet.</p>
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
                  {post.category && (
                    <div className="mt-2">
                      <Link
                        to={`/blog/category/${post.category.slug}`}
                        className="blog-post-title"
                      >
                        {post.category.name}
                      </Link>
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

export default TagPosts;
