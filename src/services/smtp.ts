import api from './api';

export interface SMTPConfig {
  id: string;
  name: string;
  host: string;
  port: number;
  email: string;
  appPassword: string;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSMTPData {
  name: string;
  host: string;
  port: number;
  email: string;
  appPassword: string;
}

export interface UpdateSMTPData {
  name?: string;
  host?: string;
  port?: number;
  email?: string;
  appPassword?: string;
  isActive?: boolean;
}

export const smtpService = {
  async getAll(): Promise<SMTPConfig[]> {
    const response = await api.get('/smtp');
    return response.data;
  },

  async getById(id: string): Promise<SMTPConfig> {
    const response = await api.get(`/smtp/${id}`);
    return response.data;
  },

  async create(data: CreateSMTPData): Promise<SMTPConfig> {
    const response = await api.post('/smtp', data);
    return response.data;
  },

  async update(id: string, data: UpdateSMTPData): Promise<SMTPConfig> {
    const response = await api.patch(`/smtp/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/smtp/${id}`);
  },

  async testConnection(id: string, testEmail?: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post(`/smtp/${id}/test`, { testEmail });
    return response.data;
  },
};
