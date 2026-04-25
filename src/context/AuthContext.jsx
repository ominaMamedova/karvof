'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getMe } from '@/lib/api';

const AuthContext = createContext(undefined);

const normalizeUser = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    name: raw.fullName || raw.name || '',
    phone: raw.phone || raw.phoneNumber || '',
    dob: raw.birthDate || raw.dob || '',
    gender: raw.gender ? String(raw.gender).toLowerCase() : '',
    username: raw.telegramUsername || raw.username || '',
    image: raw.image || raw.avatar || '',
    role: raw.role || 'client',
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for token in localStorage on mount
    const token = localStorage.getItem('karvo_token');
    const userData = localStorage.getItem('karvo_user');
    
    const hydrateAuth = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }
      setToken(token);

      let localUser = null;
      if (userData) {
        try {
          localUser = JSON.parse(userData);
        } catch {
          localUser = null;
        }
      }

      const apiUser = await getMe(token);
      const resolvedUser = normalizeUser(apiUser) || localUser;

      if (resolvedUser) {
        localStorage.setItem('karvo_user', JSON.stringify(resolvedUser));
        setUser(resolvedUser);
        setIsLoggedIn(true);
      }
      setIsLoading(false);
    };

    hydrateAuth();
  }, []);

  const refreshUser = async () => {
    const token = localStorage.getItem('karvo_token');
    if (!token) return null;
    const apiUser = await getMe(token);
    const normalized = normalizeUser(apiUser);
    if (normalized) {
      localStorage.setItem('karvo_user', JSON.stringify(normalized));
      setUser(normalized);
      return normalized;
    }
    return null;
  };

  const login = (userData, token) => {
    localStorage.setItem('karvo_token', token);
    localStorage.setItem('karvo_user', JSON.stringify(userData));
    setToken(token);
    setUser(userData);
    setIsLoggedIn(true);
    setIsAuthModalOpen(false);
    router.push('/profile');

    if (token && token !== 'mock_token') {
      getMe(token).then((apiUser) => {
        const normalized = normalizeUser(apiUser);
        if (normalized) {
          localStorage.setItem('karvo_user', JSON.stringify(normalized));
          setUser(normalized);
        }
      });
    }

    return true;
  };

  const logout = () => {
    localStorage.removeItem('karvo_token');
    localStorage.removeItem('karvo_user');
    localStorage.removeItem('karvo_cart');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('karvo:logout'));
    }
    setToken(null);
    setUser(null);
    setIsLoggedIn(false);
    router.push('/');
  };

  const openAuthModal = (product = null) => {
    if (product) {
      setPendingProduct(product);
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setPendingProduct(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn,
        isLoading,
        isAuthModalOpen,
        pendingProduct,
        setPendingProduct,
        login,
        logout,
        refreshUser,
        openAuthModal,
        closeAuthModal,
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
