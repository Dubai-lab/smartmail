import api from './api';
import type { Plan } from './plans';
import type { Payment } from './payments';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  plan?: {
    id: string;
    name: string;
    type: string;
  };
  isVerified: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface SystemLog {
  id: string;
  userId?: string;
  user?: User;
  type: 'API' | 'SMTP' | 'SYSTEM' | 'SECURITY';
  action: string;
  details: string;
  createdAt: string;
}

export interface Setting {
  id: string;
  systemEmail: string;
  defaultSMTPHost?: string;
  defaultSMTPPort?: number;
  maintenanceMode: boolean;
  maintenanceMsg?: string;
  enforce2FA: boolean;
  createdAt: string;
  updatedAt: string;
}

export const adminService = {
  async getUsers(): Promise<User[]> {
    const response = await api.get('/admin/users');
    return response.data;
  },

  async updateUser(id: string, data: { name?: string; email?: string; role?: 'USER' | 'ADMIN' }): Promise<User> {
    const response = await api.patch(`/admin/users/${id}`, data);
    return response.data;
  },

  async suspendUser(id: string): Promise<void> {
    await api.patch(`/admin/users/${id}/suspend`);
  },

  async activateUser(id: string): Promise<void> {
    await api.patch(`/admin/users/${id}/activate`);
  },

  async changeUserPlan(id: string, planId: string): Promise<void> {
    await api.patch(`/admin/users/${id}/plan`, { planId });
  },

  async getLogs(): Promise<SystemLog[]> {
    const response = await api.get('/admin/logs');
    return response.data;
  },

  async getSettings(): Promise<Setting> {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  async updateSettings(data: Partial<Setting>): Promise<Setting> {
    const response = await api.patch('/admin/settings', data);
    return response.data;
  },

  async createPlan(data: { name: string; type: 'FREE' | 'PROFESSIONAL' | 'BUSINESS'; emailLimit: number; templatesLimit: number; smtpLimit: number; price: number; discountPercent?: number; discountStart?: string; discountEnd?: string; isDiscountActive?: boolean }): Promise<Plan> {
    const response = await api.post('/admin/plans', data);
    return response.data;
  },

  async updatePlan(id: string, data: { name?: string; type?: 'FREE' | 'PROFESSIONAL' | 'BUSINESS'; emailLimit?: number; templatesLimit?: number; smtpLimit?: number; price?: number; discountPercent?: number; discountStart?: string; discountEnd?: string; isDiscountActive?: boolean }): Promise<Plan> {
    const response = await api.patch(`/admin/plans/${id}`, data);
    return response.data;
  },

  async deletePlan(id: string): Promise<void> {
    await api.delete(`/admin/plans/${id}`);
  },

  async getPayments(): Promise<Payment[]> {
    const response = await api.get('/admin/payments');
    return response.data;
  },
};
