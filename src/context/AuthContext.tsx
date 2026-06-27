import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, GoogleProfile } from '../types';
import { mockUsers } from '../data/mockUsers';
import * as storage from '../utils/storage';

interface AuthContextType {
  currentUser: User | null;
  allUsers: User[];
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  loginWithGoogle: (profile: GoogleProfile) => Promise<{ error: string | null; isNewUser: boolean }>;
  register: (data: Omit<User, 'id' | 'emailVerified' | 'phoneVerified'>) => Promise<string | null>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  verifyEmail: () => Promise<void>;
  verifyPhone: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(mockUsers);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const storedUsers = await storage.loadUsers();
      const merged = [...mockUsers];
      storedUsers.forEach(u => {
        if (!merged.find(m => m.id === u.id)) merged.push(u);
        else {
          const idx = merged.findIndex(m => m.id === u.id);
          if (idx >= 0) merged[idx] = u;
        }
      });
      setAllUsers(merged);

      const uid = await storage.loadCurrentUserId();
      if (uid) {
        const user = merged.find(u => u.id === uid) ?? null;
        setCurrentUser(user);
      }
      setLoading(false);
    })();
  }, []);

  const login = async (email: string, password: string): Promise<string | null> => {
    const user = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) return 'Invalid email or password.';
    setCurrentUser(user);
    await storage.saveCurrentUserId(user.id);
    return null;
  };

  const loginWithGoogle = async (profile: GoogleProfile): Promise<{ error: string | null; isNewUser: boolean }> => {
    // Existing user by Google ID or email
    const existing = allUsers.find(
      u => u.googleId === profile.googleId || u.email.toLowerCase() === profile.email.toLowerCase()
    );
    if (existing) {
      const updated = { ...existing, googleId: profile.googleId, authProvider: 'google' as const, photo: existing.photo ?? profile.photo };
      setCurrentUser(updated);
      const updatedAll = allUsers.map(u => u.id === updated.id ? updated : u);
      setAllUsers(updatedAll);
      await storage.saveUsers(updatedAll.filter(u => !u.id.startsWith('mock-')));
      await storage.saveCurrentUserId(updated.id);
      return { error: null, isNewUser: false };
    }
    return { error: null, isNewUser: true };
  };

  const register = async (data: Omit<User, 'id' | 'emailVerified' | 'phoneVerified'>): Promise<string | null> => {
    if (allUsers.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
      return 'An account with this email already exists.';
    }
    const newUser: User = {
      ...data,
      id: `user-${Date.now()}`,
      emailVerified: data.authProvider === 'google',
      phoneVerified: false,
    };
    const updatedUsers = [...allUsers, newUser];
    setAllUsers(updatedUsers);
    setCurrentUser(newUser);
    const realUsers = updatedUsers.filter(u => !u.id.startsWith('mock-'));
    await storage.saveUsers(realUsers);
    await storage.saveCurrentUserId(newUser.id);
    return null;
  };

  const logout = async () => {
    setCurrentUser(null);
    await storage.saveCurrentUserId(null);
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    const updatedAll = allUsers.map(u => u.id === updated.id ? updated : u);
    setAllUsers(updatedAll);
    const realUsers = updatedAll.filter(u => !u.id.startsWith('mock-'));
    await storage.saveUsers(realUsers);
    await storage.saveCurrentUserId(updated.id);
  };

  const verifyEmail = async () => updateProfile({ emailVerified: true });
  const verifyPhone = async () => updateProfile({ phoneVerified: true });

  return (
    <AuthContext.Provider value={{ currentUser, allUsers, loading, login, loginWithGoogle, register, logout, updateProfile, verifyEmail, verifyPhone }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
