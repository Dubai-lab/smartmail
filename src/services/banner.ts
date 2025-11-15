import api from './api';

export interface Banner {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  titleColor?: string;
  descColor?: string;
  titleFont?: string;
  descFont?: string;
  titleFontSize?: string;
  descFontSize?: string;
  countdownColor?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Button fields
  buttonText?: string;
  buttonLink?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  buttonFont?: string;
  buttonFontSize?: string;
  buttonBorderRadius?: string;
  buttonPadding?: string;
}

export interface CreateBannerData {
  title: string;
  description?: string;
  imageUrl?: string;
  titleColor?: string;
  descColor?: string;
  titleFont?: string;
  descFont?: string;
  titleFontSize?: string;
  descFontSize?: string;
  countdownColor?: string;
  startDate: string;
  endDate: string;
  isActive?: boolean;
  // Button fields
  buttonText?: string;
  buttonLink?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  buttonFont?: string;
  buttonFontSize?: string;
  buttonBorderRadius?: string;
  buttonPadding?: string;
}

export type UpdateBannerData = Partial<CreateBannerData>

export const bannerService = {
  // Admin endpoints
  async getAll(): Promise<Banner[]> {
    const response = await api.get('/api/admin/banners');
    return response.data;
  },

  async getById(id: string): Promise<Banner> {
    const response = await api.get(`/api/admin/banners/${id}`);
    return response.data;
  },

  async create(data: CreateBannerData): Promise<Banner> {
    const response = await api.post('/api/admin/banners', data);
    return response.data;
  },

  async update(id: string, data: UpdateBannerData): Promise<Banner> {
    const response = await api.put(`/api/admin/banners/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/api/admin/banners/${id}`);
  },

  // Public endpoints
  async getActive(): Promise<Banner[]> {
    const response = await api.get('/api/banners/active');
    return response.data;
  },
};
