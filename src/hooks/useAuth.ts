'use client';

import { useState, useEffect } from 'react';
import { nyxApi } from '@/lib/api';
import { User } from '@/types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('nyx_token');
      
      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      const response = await nyxApi.checkAuthStatus();
      setUser(response.user);
      setIsAuthenticated(true);
    } catch (error) {
      localStorage.removeItem('nyx_token');
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, otp: string) => {
    const response = await nyxApi.login({ email, otp });
    setUser(response.user);
    setIsAuthenticated(true);
    return response;
  };

  const loginDemo = async () => {
    const response = await nyxApi.getDemoToken();
    setUser(response.user);
    setIsAuthenticated(true);
    return response;
  };

  const logout = () => {
    nyxApi.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const sendOtp = async (email: string) => {
    return nyxApi.sendOtp({ email });
  };

  return {
    user,
    loading,
    isAuthenticated,
    login,
    loginDemo,
    logout,
    sendOtp,
    checkAuthStatus,
  };
};