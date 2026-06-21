import React, { createContext, useState, useEffect, type ReactNode } from 'react';
import { api } from '../services/api.js';

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'admin';
  avatar?: string;
}

interface AuthContextType {
  user: AdminUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, OTP_or_Password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to load auth data from local storage
    const storedToken = localStorage.getItem('admin_token');
    const storedUser = localStorage.getItem('admin_user');
    
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (e) {
        // Clear corrupt storage
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, OTP_or_Password: string) => {
    setLoading(true);
    try {
      // In Instant Foodie, admin logs in via /auth/admin/login
      const res = await api.post<any>('/auth/admin/login', { email, password: OTP_or_Password });

      if (res.success && res.data) {
        const rawData = res.data;
        const token = rawData.token || rawData.tokens?.accessToken;
        const user = rawData.user;
        
        if (!token) {
          throw new Error('No access token received from server.');
        }
        
        if (user.role !== 'admin') {
          throw new Error('Access denied. You are not authorized as an admin.');
        }

        localStorage.setItem('admin_token', token);
        localStorage.setItem('admin_user', JSON.stringify(user));
        
        setToken(token);
        setUser(user);
      } else {
        throw new Error(res.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
