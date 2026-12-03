import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { LangCode } from '../i18n/translations';

export interface User {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  preferredLanguage: LangCode;
  role: string;
  onboardingCompleted: boolean;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  language: LangCode;
  loading: boolean;
  setLanguage: (lang: LangCode) => void;
  loginWithPayload: (token: string, user: User) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('krishimitra_token'));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('krishimitra_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [language, setLanguageState] = useState<LangCode>(() => {
    return (localStorage.getItem('krishimitra_lang') as LangCode) || 'en';
  });
  const [loading, setLoading] = useState<boolean>(Boolean(localStorage.getItem('krishimitra_token')));

  const refreshUser = async () => {
    const activeToken = localStorage.getItem('krishimitra_token');
    if (!activeToken) {
      setLoading(false);
      return;
    }
    try {
      const resp = await api.get('/auth/me');
      const u = resp.data.data.user;
      setUser(u);
      localStorage.setItem('krishimitra_user', JSON.stringify(u));
      if (u.preferredLanguage) {
        setLanguageState(u.preferredLanguage);
        localStorage.setItem('krishimitra_lang', u.preferredLanguage);
      }
    } catch {
      localStorage.removeItem('krishimitra_token');
      localStorage.removeItem('krishimitra_user');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const loginWithPayload = (newToken: string, newUser: User) => {
    localStorage.setItem('krishimitra_token', newToken);
    localStorage.setItem('krishimitra_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    if (newUser.preferredLanguage) {
      setLanguageState(newUser.preferredLanguage);
      localStorage.setItem('krishimitra_lang', newUser.preferredLanguage);
    }
  };

  const setLanguage = (lang: LangCode) => {
    setLanguageState(lang);
    localStorage.setItem('krishimitra_lang', lang);
    if (token) {
      api.put('/profile', { preferredLanguage: lang }).catch(() => {});
    }
  };

  const logout = () => {
    localStorage.removeItem('krishimitra_token');
    localStorage.removeItem('krishimitra_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        language,
        loading,
        setLanguage,
        loginWithPayload,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
