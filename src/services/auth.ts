import api from './api';

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  planId?: string;
  skipLogin?: boolean;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    plan?: {
      id: string;
      name: string;
      type: 'FREE' | 'PROFESSIONAL' | 'BUSINESS';
      emailLimit: number;
      templatesLimit: number;
      smtpLimit: number;
      price: number;
    };
  };
  tempToken?: string;
  skipLogin?: boolean;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  email: string;
  otp: string;
  newPassword: string;
}

export const authService = {
  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post('/auth/login', data);
    return response.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  async registerWithSkipLogin(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post('/auth/register', { ...data, skipLogin: true });
    return response.data;
  },

  async getProfile() {
    const response = await api.get('/users/profile');
    return response.data;
  },

  async updateProfile(data: { name?: string; bio?: string; phoneNumber?: string }) {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  async changePassword(data: { currentPassword: string; newPassword: string }) {
    const response = await api.put('/users/change-password', data);
    return response.data;
  },

  logout() {
    sessionStorage.removeItem('token');
    // Don't redirect here, let the component handle navigation
  },

  isAuthenticated(): boolean {
    return !!sessionStorage.getItem('token');
  },

  getToken(): string | null {
    return sessionStorage.getItem('token');
  },

  setToken(token: string) {
    sessionStorage.setItem('token', token);
  },

  async forgotPassword(data: ForgotPasswordData): Promise<{ message: string }> {
    const response = await api.post('/auth/forgot-password', data);
    return response.data;
  },

  async resetPassword(data: ResetPasswordData): Promise<{ message: string }> {
    const response = await api.post('/auth/reset-password', data);
    return response.data;
  },

  async sendVerification(data: { email: string }): Promise<{ message: string }> {
    const response = await api.post('/auth/send-verification', data);
    return response.data;
  },

  async verifyEmail(data: { email: string; otp: string }): Promise<{ message: string }> {
    const response = await api.post('/auth/verify-email', data);
    return response.data;
  },
};
