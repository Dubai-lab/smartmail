import api from './api';

export interface Payment {
  id: string;
  userId: string;
  planId: string | null;
  amount: number;
  method: 'CARD' | 'MOMO';
  transactionId: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  createdAt: string;
  user?: {
    email: string;
  };
  plan?: {
    name: string;
  };
}

export const paymentsService = {
  async getUserPayments(): Promise<Payment[]> {
    const response = await api.get('/payments');
    return response.data;
  },

  async getAllPayments(): Promise<Payment[]> {
    const response = await api.get('/payments');
    return response.data;
  },

  async getAllPaymentsAdmin(): Promise<Payment[]> {
    const response = await api.get('/payments/admin');
    return response.data;
  },

  async verifyCheckoutSession(sessionId: string): Promise<{ success: boolean; message: string }> {
    const response = await api.post('/payments/verify-checkout-session', { sessionId });
    return response.data;
  },
};
