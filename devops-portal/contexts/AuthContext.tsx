import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'developer';
  joinedAt: string;
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const stored = await AsyncStorage.getItem('devops_user');
      if (stored) setUser(JSON.parse(stored));
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string): Promise<boolean> {
    if (!email.trim() || !password.trim()) return false;
    const parts = email.split('@')[0].replace(/[._-]/g, ' ').split(' ');
    const name = parts.map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const u: User = {
      id: '1',
      name,
      email: email.toLowerCase().trim(),
      role: email.includes('admin') ? 'admin' : 'developer',
      joinedAt: 'June 2025',
    };
    await AsyncStorage.setItem('devops_user', JSON.stringify(u));
    setUser(u);
    return true;
  }

  async function register(name: string, email: string, _password: string): Promise<boolean> {
    if (!name.trim() || !email.trim()) return false;
    const u: User = {
      id: '1',
      name: name.trim(),
      email: email.toLowerCase().trim(),
      role: 'developer',
      joinedAt: 'June 2025',
    };
    await AsyncStorage.setItem('devops_user', JSON.stringify(u));
    setUser(u);
    return true;
  }

  async function logout() {
    await AsyncStorage.removeItem('devops_user');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
