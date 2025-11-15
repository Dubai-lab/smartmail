import api from './api';

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  videoUrl?: string;
  videoEmbed?: string;
  status: string;
  author: {
    name: string;
    email: string;
  };
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  tags: {
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }[];
  comments: {
    id: string;
    content: string;
    author?: {
      name: string;
    };
    createdAt: string;
  }[];
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  _count: {
    posts: number;
  };
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  _count: {
    posts: number;
  };
}

export const blogService = {
  // Public blog endpoints
  getAllPosts: async (search?: string, categorySlug?: string, tagSlug?: string): Promise<Post[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (categorySlug) params.append('category', categorySlug);
    if (tagSlug) params.append('tag', tagSlug);
    const response = await api.get(`/api/blog/posts?${params.toString()}`);
    return response.data;
  },

  getPostBySlug: async (slug: string): Promise<Post | null> => {
    const response = await api.get(`/api/blog/posts/${slug}`);
    return response.data;
  },

  getPostsByCategory: async (slug: string): Promise<Post[]> => {
    const response = await api.get(`/api/blog/category/${slug}`);
    return response.data;
  },

  getPostsByTag: async (tagId: string): Promise<Post[]> => {
    const response = await api.get(`/api/blog/tag/${tagId}`);
    return response.data;
  },

  getCategories: async (): Promise<Category[]> => {
    const response = await api.get('/api/blog/categories');
    return response.data;
  },

  getTags: async (): Promise<Tag[]> => {
    const response = await api.get('/api/blog/tags');
    return response.data;
  },
};
