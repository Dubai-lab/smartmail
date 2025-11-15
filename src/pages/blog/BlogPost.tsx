import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { blogService, type Post } from '../../services/blog';
import '../../styles/blog.css';

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper function to convert YouTube URLs to embed URLs
  const getEmbedUrl = (url: string) => {
    if (!url) return '';

    // YouTube watch URL
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    if (youtubeMatch) {
      return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
    }

    // YouTube embed URL (already correct)
    if (url.includes('youtube.com/embed/') || url.includes('youtu.be/')) {
      return url;
    }

    // Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    // Return original URL if not recognized
    return url;
  };

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) return;

      try {
        const data = await blogService.getPostBySlug(slug);
        setPost(data);
      } catch (error) {
        console.error('Error fetching post:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="blog-container">
        <div className="blog-loading">Loading blog post...</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="blog-container">
        <div className="container">
          <h1>Post not found</h1>
          <p>The blog post you're looking for doesn't exist or has been removed.</p>
          <Link to="/blog" className="back-link">
            ← Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="blog-container">
      <div className="container">
        <article>
          <header className="mb-8">
            <h1>{post.title}</h1>

            <div className="blog-post-meta mb-4">
              <span>By {post.author.name}</span>
              {post.publishedAt && (
                <>
                  <span className="mx-2">•</span>
                  <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                </>
              )}
            </div>

            {post.category && (
              <div className="mb-4">
                <Link
                  to={`/blog/category/${post.category.slug}`}
                  className="blog-post-title"
                >
                  {post.category.name}
                </Link>
              </div>
            )}

            {post.tags.length > 0 && (
              <div className="blog-post-tags mb-6">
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
          </header>

          {post.coverImage && (
            <div className="mb-8">
              <img
                src={post.coverImage}
                alt={post.title}
                className="blog-post-image"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const placeholder = document.createElement('div');
                  placeholder.className = 'image-placeholder';
                  placeholder.textContent = 'Image could not be loaded';
                  target.parentNode?.appendChild(placeholder);
                }}
              />
            </div>
          )}

          <div
            className="blog-content mb-8"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {post.videoUrl && (
            <div className="mb-8">
              <h3>Video</h3>
              <div className="video-container">
                <iframe
                  src={getEmbedUrl(post.videoUrl)}
                  title={post.title}
                  className="video-iframe"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            </div>
          )}

          {post.videoEmbed && (
            <div className="mb-8">
              <h3>Embedded Video</h3>
              <div dangerouslySetInnerHTML={{ __html: post.videoEmbed }} />
            </div>
          )}

          <footer className="border-t pt-8">
            <Link to="/blog" className="back-link">
              ← Back to Blog
            </Link>
          </footer>
        </article>
      </div>
    </div>
  );
};

export default BlogPost;
