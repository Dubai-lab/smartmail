import api from './api';

export interface ContactData {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactResponse {
  id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  reply?: string;
  repliedBy?: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export const submitContact = async (contactData: ContactData): Promise<ContactResponse> => {
  try {
    const response = await api.post<ContactResponse>('/contacts', contactData);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to submit contact');
  }
};

// Admin functions
export const getAllContacts = async (userId?: string): Promise<ContactResponse[]> => {
  try {
    const params = userId ? { userId } : {};
    const response = await api.get<ContactResponse[]>('/contacts', { params });
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to fetch contacts');
  }
};

export const getContactsByStatus = async (status: string): Promise<ContactResponse[]> => {
  try {
    const response = await api.get<ContactResponse[]>('/contacts/status', { params: { status } });
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to fetch contacts by status');
  }
};

export const getContactById = async (id: string): Promise<ContactResponse> => {
  try {
    const response = await api.get<ContactResponse>(`/contacts/${id}`);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to fetch contact');
  }
};

export const updateContact = async (id: string, data: Partial<ContactData>): Promise<ContactResponse> => {
  try {
    const response = await api.patch<ContactResponse>(`/contacts/${id}`, data);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to update contact');
  }
};

export const deleteContact = async (id: string): Promise<void> => {
  try {
    await api.delete(`/contacts/${id}`);
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to delete contact');
  }
};

export const replyToContact = async (id: string, reply: string): Promise<ContactResponse> => {
  try {
    const response = await api.post<ContactResponse>(`/contacts/${id}/reply`, { reply });
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to reply to contact');
  }
};

export const markAsResolved = async (id: string): Promise<ContactResponse> => {
  try {
    const response = await api.post<ContactResponse>(`/contacts/${id}/resolve`);
    return response.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: { message?: string } } };
    throw new Error(err.response?.data?.message || 'Failed to resolve contact');
  }
};
