import api from './api';

export interface Template {
  id: string;
  name: string;
  subject: string;
  designJson: Record<string, unknown>;
  html: string;
  variables: string[];
  previewUrl?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTemplateData {
  name: string;
  subject: string;
  designJson: Record<string, unknown>;
  html: string;
  variables: string[];
}

export interface UpdateTemplateData {
  name?: string;
  subject?: string;
  designJson?: Record<string, unknown>;
  html?: string;
  variables?: string[];
}

export const templatesService = {
  async getAll(): Promise<Template[]> {
    const response = await api.get('/templates');
    return response.data;
  },

  async getById(id: string): Promise<Template> {
    const response = await api.get(`/templates/${id}`);
    return response.data;
  },

  async create(data: CreateTemplateData): Promise<Template> {
    const response = await api.post('/templates', data);
    return response.data;
  },

  async update(id: string, data: UpdateTemplateData): Promise<Template> {
    const response = await api.patch(`/templates/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/templates/${id}`);
  },

  async duplicate(id: string): Promise<Template> {
    const response = await api.post(`/templates/${id}/duplicate`);
    return response.data;
  },

  async getVersions(id: string): Promise<Record<string, unknown>[]> {
    const response = await api.get(`/templates/${id}/versions`);
    return response.data;
  },

  async createVersion(id: string, data: { designJson: Record<string, unknown>; html: string }): Promise<Record<string, unknown>> {
    const response = await api.post(`/templates/${id}/versions`, data);
    return response.data;
  },
};
