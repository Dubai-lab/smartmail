import type { Post } from '../../services/blog';

interface PostContentProps {
  post: Post;
}

const PostContent = ({ post }: PostContentProps) => {
  return (
    <article className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>

        <div className="flex items-center text-gray-600 mb-4">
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
            <span className="text-blue-600">{post.category.name}</span>
          </div>
        )}

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tagRelation) => (
              <span
                key={tagRelation.tag.id}
                className="bg-gray-100 px-3 py-1 rounded-full text-sm"
              >
                {tagRelation.tag.name}
              </span>
            ))}
          </div>
        )}
      </header>

      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          className="w-full h-64 object-cover rounded-lg mb-8"
        />
      )}

      <div
        className="prose max-w-none mb-8"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {post.videoUrl && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Video</h3>
          <div className="aspect-w-16 aspect-h-9">
            <iframe
              src={post.videoUrl}
              title={post.title}
              className="w-full h-full rounded-lg"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {post.videoEmbed && (
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Embedded Video</h3>
          <div dangerouslySetInnerHTML={{ __html: post.videoEmbed }} />
        </div>
      )}
    </article>
  );
};

export default PostContent;
