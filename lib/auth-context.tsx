'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import Cookies from 'js-cookie';
import { User } from './types';
import { authApi } from './api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, phone: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const userData = await authApi.getCurrentUser();
      setUser(userData);
      Cookies.set('user', JSON.stringify(userData), { expires: 7 });
    } catch (error) {
      console.error('Failed to refresh user:', error);
      logout();
    }
  }, []);

  useEffect(() => {
    const storedToken = Cookies.get('auth_token');
    const storedUser = Cookies.get('user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        Cookies.remove('user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Simulate login without backend
    const fakeUser = {
      id: '1',
      email,
      name: 'admin@gmail.com',
      phone: '1231231231',
      role: 'user' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const fakeToken = 'fake-jwt-token';
    setToken(fakeToken);
    setUser(fakeUser);
    Cookies.set('auth_token', fakeToken, { expires: 7 });
    Cookies.set('user', JSON.stringify(fakeUser), { expires: 7 });
  };

  const adminLogin = async (email: string, password: string) => {
    // Simulate admin login without backend
    const fakeUser = {
      id: '1',
      email,
      name: 'admin@gmail.com',
      phone: '1231231231',
      role: 'admin' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const fakeToken = 'fake-jwt-token-admin';
    setToken(fakeToken);
    setUser(fakeUser);
    Cookies.set('auth_token', fakeToken, { expires: 7 });
    Cookies.set('user', JSON.stringify(fakeUser), { expires: 7 });
  };

  const signup = async (email: string, password: string, name: string, phone: string) => {
    // Simulate signup without backend
    const fakeUser = {
      id: '1',
      email,
      name,
      phone,
      role: 'user' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const fakeToken = 'fake-jwt-token';
    setToken(fakeToken);
    setUser(fakeUser);
    Cookies.set('auth_token', fakeToken, { expires: 7 });
    Cookies.set('user', JSON.stringify(fakeUser), { expires: 7 });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    Cookies.remove('auth_token');
    Cookies.remove('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.role === 'admin',
        login,
        adminLogin,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
