import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { blogService, type Post, type Category, type Tag } from '../../services/blog';
import '../../styles/blog.css';

const BlogList = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await blogService.getAllPosts(search, selectedCategory, selectedTag);
        setPosts(data);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [search, selectedCategory, selectedTag]);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [categoriesData, tagsData] = await Promise.all([
          blogService.getCategories(),
          blogService.getTags(),
        ]);
        setCategories(categoriesData);
        setTags(tagsData);
      } catch (error) {
        console.error('Error fetching filters:', error);
      }
    };

    fetchFilters();
  }, []);

  if (loading) {
    return (
      <div className="blog-container">
        <div className="blog-loading">Loading blog posts...</div>
      </div>
    );
  }

  return (
    <div className="blog-container">
      <div className="container">
        <h1>Blog</h1>
        <p className="mb-8">Discover insights, tutorials, and updates from our team.</p>

        {/* Search and Filter Section */}
        <div className="blog-filters">
          <div className="blog-search">
            <input
              type="text"
              placeholder="Search posts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="blog-search-input"
            />
          </div>
          <div className="blog-filter-selects">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="blog-filter-select"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="blog-filter-select"
            >
              <option value="">All Tags</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.slug}>
                  {tag.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {posts.length === 0 ? (
          <p>No blog posts available yet. Check back soon!</p>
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

export default BlogList;
