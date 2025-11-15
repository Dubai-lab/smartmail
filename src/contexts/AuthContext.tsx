import React, { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/auth';
import type { AuthResponse } from '../services/auth';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  phoneNumber?: string;
  bio?: string;
  profileImage?: string;
  isVerified?: boolean;
  plan?: {
    id: string;
    name: string;
    type: 'FREE' | 'PROFESSIONAL' | 'BUSINESS';
    emailLimit: number;
    templatesLimit: number;
    smtpLimit: number;
    price: number;
  };
}

interface AuthContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  registerWithSkipLogin: (name: string, email: string, password: string, planId?: string) => Promise<{ tempToken: string; user: User }>;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = authService.getToken();
    if (token) {
      // Verify token and get user profile
      authService.getProfile()
        .then((profile) => {
          setUser(profile);
        })
        .catch(() => {
          // Clear invalid token and user state
          sessionStorage.removeItem('token');
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  // Refresh user profile after payment completion
  const refreshUser = async () => {
    try {
      const profile = await authService.getProfile();
      setUser(profile);
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
    }
  };

  const login = async (email: string, password: string) => {
    // eslint-disable-next-line no-useless-catch
    try {
      const response: AuthResponse = await authService.login({ email, password });
      authService.setToken(response.access_token);
      sessionStorage.setItem('userRole', response.user.role);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    // eslint-disable-next-line no-useless-catch
    try {
      const response: AuthResponse = await authService.register({ name, email, password });
      authService.setToken(response.access_token);
      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const registerWithSkipLogin = async (name: string, email: string, password: string, planId?: string) => {
    // eslint-disable-next-line no-useless-catch
    try {
      const response: AuthResponse = await authService.registerWithSkipLogin({ name, email, password, planId, skipLogin: true });
      // Use access_token as tempToken for payment flow
      const tempToken = response.access_token || response.tempToken || '';
      if (!tempToken) {
        throw new Error('Failed to generate temporary token');
      }
      return { tempToken, user: response.user };
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    sessionStorage.removeItem('userRole');
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    setUser,
    login,
    register,
    registerWithSkipLogin,
    logout,
    isAuthenticated: !!user,
    loading,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
