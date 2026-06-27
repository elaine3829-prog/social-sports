import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Message, ToastPayload } from '../types';
import { useAuth } from './AuthContext';
import * as storage from '../utils/storage';
import { playMatchChime } from '../utils/chime';

interface AppContextType {
  mySwipes: Record<string, 'right' | 'left'>;
  conversations: Record<string, Message[]>;
  selectedUser: User | null;
  toast: ToastPayload | null;
  swipeRight: (user: User) => void;
  swipeLeft: (user: User) => void;
  sendMessage: (toUserId: string, text: string) => void;
  showProfile: (user: User) => void;
  hideProfile: () => void;
  showToast: (payload: ToastPayload) => void;
  isMatch: (userId: string) => boolean;
  getMatches: () => User[];
  getRequested: () => User[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { currentUser, allUsers } = useAuth();
  const [mySwipes, setMySwipes] = useState<Record<string, 'right' | 'left'>>({});
  const [conversations, setConversations] = useState<Record<string, Message[]>>({});
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [toast, setToast] = useState<ToastPayload | null>(null);

  useEffect(() => {
    if (!currentUser) { setMySwipes({}); setConversations({}); return; }
    (async () => {
      const swipes = await storage.loadSwipes(currentUser.id);
      setMySwipes(swipes);
      const msgs = await storage.loadMessages(currentUser.id);
      setConversations(msgs);
    })();
  }, [currentUser?.id]);

  const showToast = (payload: ToastPayload) => {
    setToast(payload);
    setTimeout(() => setToast(null), 4000);
  };

  const isMatch = (userId: string): boolean => {
    if (!currentUser) return false;
    const iSwipedRight = mySwipes[userId] === 'right';
    const theySwipedRight = allUsers.find(u => u.id === userId)?.preSwipedRight ?? false;
    return iSwipedRight && theySwipedRight;
  };

  const getMatches = (): User[] =>
    allUsers.filter(u => u.id !== currentUser?.id && isMatch(u.id));

  const getRequested = (): User[] =>
    allUsers.filter(u => u.id !== currentUser?.id && mySwipes[u.id] === 'right' && !isMatch(u.id));

  const swipeRight = async (user: User) => {
    if (!currentUser) return;
    const updated = { ...mySwipes, [user.id]: 'right' as const };
    setMySwipes(updated);
    await storage.saveSwipes(currentUser.id, updated);

    if (user.preSwipedRight) {
      playMatchChime();
      showToast({ type: 'match', message: `You matched with ${user.name}! 🎉`, matchedUser: user });
    } else {
      showToast({ type: 'success', message: `Connection request sent to ${user.name}!` });
    }
    setSelectedUser(null);
  };

  const swipeLeft = async (user: User) => {
    if (!currentUser) return;
    const updated = { ...mySwipes, [user.id]: 'left' as const };
    setMySwipes(updated);
    await storage.saveSwipes(currentUser.id, updated);
    setSelectedUser(null);
  };

  const sendMessage = async (toUserId: string, text: string) => {
    if (!currentUser) return;
    const msg: Message = {
      id: `msg-${Date.now()}`,
      fromUserId: currentUser.id,
      text,
      timestamp: Date.now(),
    };
    const updated = { ...conversations, [toUserId]: [...(conversations[toUserId] ?? []), msg] };
    setConversations(updated);
    await storage.saveMessages(currentUser.id, updated);
  };

  return (
    <AppContext.Provider value={{
      mySwipes, conversations, selectedUser, toast,
      swipeRight, swipeLeft, sendMessage,
      showProfile: setSelectedUser, hideProfile: () => setSelectedUser(null),
      showToast, isMatch, getMatches, getRequested,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
