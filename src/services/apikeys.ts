import api from './api';

export interface APIKey {
  id: string;
  name: string;
  key: string;
  smtpId: string;
  smtp?: {
    id: string;
    name: string;
    host: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAPIKeyData {
  name: string;
  smtpId: string;
}

export interface UpdateAPIKeyData {
  name?: string;
  smtpId?: string;
  isActive?: boolean;
}

export const apiKeysService = {
  async getAll(): Promise<APIKey[]> {
    const response = await api.get('/apikeys');
    return response.data;
  },

  async getById(id: string): Promise<APIKey> {
    const response = await api.get(`/apikeys/${id}`);
    return response.data;
  },

  async create(data: CreateAPIKeyData): Promise<APIKey> {
    const response = await api.post('/apikeys', data);
    return response.data;
  },

  async update(id: string, data: UpdateAPIKeyData): Promise<APIKey> {
    const response = await api.patch(`/apikeys/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/apikeys/${id}`);
  },
};
