import React, { createContext, useState, useEffect, type ReactNode } from 'react';
import { api } from '../services/api.js';

export interface RestaurantUser {
  id: string;
  name: string;
  email: string;
  role: 'restaurant';
}

export interface RestaurantData {
  _id: string;
  name: string;
  description: string;
  logo?: string;
  banner?: string;
  address: string;
  phone?: string;
  cuisines: string[];
  rating: number;
  totalRatings: number;
  isOpen: boolean;
  isApproved: boolean;
  commission: number;
  openingHours?: Record<string, { open: string; close: string }>;
}

interface AuthContextType {
  user: RestaurantUser | null;
  restaurant: RestaurantData | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateRestaurant: (data: Partial<RestaurantData>) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<RestaurantUser | null>(null);
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('restaurant_token');
    const storedUser = localStorage.getItem('restaurant_user');
    const storedRestaurant = localStorage.getItem('restaurant_data');
    
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        if (storedRestaurant) {
          setRestaurant(JSON.parse(storedRestaurant));
        }
      } catch (e) {
        localStorage.removeItem('restaurant_token');
        localStorage.removeItem('restaurant_user');
        localStorage.removeItem('restaurant_data');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await api.post<any>('/auth/restaurant/login', { email, password });

      if (res.success && res.data) {
        const rawData = res.data;
        const token = rawData.token || rawData.tokens?.accessToken;
        const restaurant = rawData.restaurant;
        
        if (!token) {
          throw new Error('No access token received from server.');
        }

        // Reconstruct user session object from restaurant owner info
        const user: RestaurantUser = rawData.user || {
          id: restaurant._id,
          name: restaurant.owner.name,
          email: restaurant.owner.email,
          role: 'restaurant'
        };
        
        if (user.role !== 'restaurant') {
          throw new Error('Access denied. This portal is for restaurant owners only.');
        }

        localStorage.setItem('restaurant_token', token);
        localStorage.setItem('restaurant_user', JSON.stringify(user));
        localStorage.setItem('restaurant_data', JSON.stringify(restaurant));
        
        setToken(token);
        setUser(user);
        setRestaurant(restaurant);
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
    localStorage.removeItem('restaurant_token');
    localStorage.removeItem('restaurant_user');
    localStorage.removeItem('restaurant_data');
    setToken(null);
    setUser(null);
    setRestaurant(null);
    window.location.href = '/login';
  };

  const updateRestaurant = (data: Partial<RestaurantData>) => {
    if (restaurant) {
      const updated = { ...restaurant, ...data };
      setRestaurant(updated);
      localStorage.setItem('restaurant_data', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ user, restaurant, token, loading, login, logout, updateRestaurant }}>
      {children}
    </AuthContext.Provider>
  );
};
