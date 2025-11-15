import api from './api';

export interface Plan {
  id: string;
  name: string;
  type: 'FREE' | 'PROFESSIONAL' | 'BUSINESS';
  emailLimit: number;
  templatesLimit: number;
  smtpLimit: number;
  price: number;
  // 🆕 Discount Fields
  discountPercent?: number;
  discountStart?: string;
  discountEnd?: string;
  isDiscountActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const plansService = {
  async getAll(): Promise<Plan[]> {
    const response = await api.get('/plans');
    return response.data;
  },

  async getById(id: string): Promise<Plan> {
    const response = await api.get(`/plans/${id}`);
    return response.data;
  },

  async upgrade(data: { planId: string; paymentMethod: 'CARD' | 'MOMO' }): Promise<Record<string, unknown>> {
    const response = await api.post('/payments/upgrade', data);
    return response.data;
  },

  async createCheckoutSession(planId: string): Promise<{ sessionId: string; url: string }> {
    const response = await api.post('/payments/create-checkout-session', {
      planId,
    }, {
      params: {
        success_url: `${window.location.origin}/payment?success=true`,
        cancel_url: `${window.location.origin}/dashboard`
      }
    });
    return response.data;
  },

  async createPaymentIntent(planId: string): Promise<{ clientSecret: string }> {
    const response = await api.post('/payments/payment-intent', { planId });
    return response.data;
  },
};
