'use client';

// context/AuthContext.tsx
// Client-side auth context — delegates login/register/logout to server API routes.
// Session state is loaded from /api/auth/me on mount.

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type UserRole = 'USER' | 'BUSINESS' | 'VERIFIER' | 'SUPPORT' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  city?: string;
  favoritePlaces: string[];
}

export type AuthModalReason = 'booking' | 'official_page' | 'ai_assistant' | 'general';

export interface AuthModalConfig {
  reason?: AuthModalReason;
  title?: string;
  subtitle?: string;
  venueName?: string;
  redirectUrl?: string;
  targetUrl?: string;
  initialTab?: 'login' | 'register';
  onSuccess?: () => void;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string,
    role?: 'USER' | 'BUSINESS',
    city?: string,
    extra?: {
      businessName?: string;
      categoryName?: string;
      phone?: string;
      website?: string;
      departmentHead?: string;
    }
  ) => Promise<{ success: boolean; error?: string; user?: AuthUser }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  toggleFavorite: (placeId: string) => void;
  isFavorite: (placeId: string) => boolean;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  isAuthModalOpen: boolean;
  authModalConfig: AuthModalConfig | null;
  openAuthModal: (config?: AuthModalConfig) => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalConfig, setAuthModalConfig] = useState<AuthModalConfig | null>(null);

  const openAuthModal = useCallback((config?: AuthModalConfig) => {
    setAuthModalConfig(config || { reason: 'general' });
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) { setUser(null); return; }
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  // On mount: verify session with server
  useEffect(() => {
    refreshUser().finally(() => setIsLoading(false));
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<{ success: boolean; user?: AuthUser; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Login failed.' };
      setUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: 'USER' | 'BUSINESS' = 'USER',
    city: string = 'Addis Ababa',
    extra?: {
      businessName?: string;
      categoryName?: string;
      phone?: string;
      website?: string;
      departmentHead?: string;
    }
  ): Promise<{ success: boolean; error?: string; user?: AuthUser }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, city, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data.error || 'Registration failed.' };
      setUser(data.user);
      return { success: true, user: data.user };
    } catch {
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      setUser(null);
    }
  };

  // Favorites are persisted via /api/user/favorites (created below)
  // For immediate UI responsiveness, we also mirror them locally
  const toggleFavorite = async (placeId: string) => {
    if (!user) return;
    const isFav = user.favoritePlaces.includes(placeId);
    const updated = isFav
      ? user.favoritePlaces.filter((id) => id !== placeId)
      : [...user.favoritePlaces, placeId];
    setUser({ ...user, favoritePlaces: updated });
    // Persist to server
    try {
      await fetch('/api/user/favorites', {
        method: isFav ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placeId }),
      });
    } catch { /* silently fail — UI already updated */ }
  };

  const isFavorite = (placeId: string) => {
    return user ? user.favoritePlaces.includes(placeId) : false;
  };

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!user) return false;
    const arr = Array.isArray(roles) ? roles : [roles];
    return arr.includes(user.role);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
        toggleFavorite,
        isFavorite,
        hasRole,
        isAuthModalOpen,
        authModalConfig,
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
