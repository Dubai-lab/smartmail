import { Link } from 'react-router-dom';
import type { Post } from '../../services/blog';

interface BlogCardProps {
  post: Post;
}

const BlogCard = ({ post }: BlogCardProps) => {
  return (
    <article className="bg-white rounded-lg shadow-md overflow-hidden">
      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-2">
          <Link
            to={`/blog/${post.slug}`}
            className="text-blue-600 hover:text-blue-800"
          >
            {post.title}
          </Link>
        </h2>
        {post.excerpt && (
          <p className="text-gray-600 mb-4">{post.excerpt}</p>
        )}
        <div className="flex items-center text-sm text-gray-500">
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
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {post.category.name}
            </Link>
          </div>
        )}
        {post.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {post.tags.map((tagRelation) => (
              <Link
                key={tagRelation.tag.id}
                to={`/blog/tag/${tagRelation.tag.slug}`}
                className="text-xs bg-gray-100 px-2 py-1 rounded"
              >
                {tagRelation.tag.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogCard;
