import api from './api';

export interface SendMailData {
  apiKey: string;
  recipient: string;
  subject: string;
  html: string;
  templateId?: string;
  variables?: Record<string, string>;
}

export interface MailResponse {
  success: boolean;
  message: string;
  emailLogId?: string;
}

export const mailService = {
  async sendOTP(data: {
    apiKey: string;
    recipient: string;
    otp: string;
    templateId?: string;
  }): Promise<MailResponse> {
    const response = await api.post('/mail/send', {
      ...data,
      type: 'OTP',
    });
    return response.data;
  },

  async sendMail(data: SendMailData): Promise<MailResponse> {
    const response = await api.post('/mail/send', data);
    return response.data;
  },
};
