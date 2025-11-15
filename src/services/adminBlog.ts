import api from './api';

export interface CreatePostData {
  title: string;
  content: string;
  excerpt?: string;
  coverImage?: string;
  videoUrl?: string;
  videoEmbed?: string;
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  categoryId?: string;
  tagIds?: string[];
}

export type UpdatePostData = Partial<CreatePostData>

export const adminBlogService = {
  // Admin blog endpoints
  getAllPosts: async () => {
    const response = await api.get('/api/admin/posts');
    return response.data;
  },

  createPost: async (data: CreatePostData) => {
    const response = await api.post('/api/admin/posts', data);
    return response.data;
  },

  updatePost: async (id: string, data: UpdatePostData) => {
    const response = await api.put(`/api/admin/posts/${id}`, data);
    return response.data;
  },

  deletePost: async (id: string) => {
    const response = await api.delete(`/api/admin/posts/${id}`);
    return response.data;
  },

  publishPost: async (id: string) => {
    const response = await api.patch(`/api/admin/posts/${id}/publish`);
    return response.data;
  },

  createCategory: async (name: string, description?: string) => {
    const response = await api.post('/api/admin/posts/categories', { name, description });
    return response.data;
  },

  createTag: async (name: string) => {
    const response = await api.post('/api/admin/posts/tags', { name });
    return response.data;
  },

  getAllCategories: async () => {
    const response = await api.get('/api/admin/posts/categories');
    return response.data;
  },

  getAllTags: async () => {
    const response = await api.get('/api/admin/posts/tags');
    return response.data;
  },

  updateCategory: async (id: string, name: string, description?: string) => {
    const response = await api.put(`/api/admin/posts/categories/${id}`, { name, description });
    return response.data;
  },

  updateTag: async (id: string, name: string) => {
    const response = await api.put(`/api/admin/posts/tags/${id}`, { name });
    return response.data;
  },

  deleteCategory: async (id: string) => {
    const response = await api.delete(`/api/admin/posts/categories/${id}`);
    return response.data;
  },

  deleteTag: async (id: string) => {
    const response = await api.delete(`/api/admin/posts/tags/${id}`);
    return response.data;
  },
};
