import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Message } from '../types';

const K = {
  users: '@social:users',
  currentUserId: '@social:currentUserId',
  swipes: (uid: string) => `@social:swipes:${uid}`,
  messages: (uid: string) => `@social:msgs:${uid}`,
};

export async function loadUsers(): Promise<User[]> {
  try {
    const raw = await AsyncStorage.getItem(K.users);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export async function saveUsers(users: User[]): Promise<void> {
  await AsyncStorage.setItem(K.users, JSON.stringify(users));
}

export async function loadCurrentUserId(): Promise<string | null> {
  return AsyncStorage.getItem(K.currentUserId);
}

export async function saveCurrentUserId(id: string | null): Promise<void> {
  if (id) await AsyncStorage.setItem(K.currentUserId, id);
  else await AsyncStorage.removeItem(K.currentUserId);
}

export async function loadSwipes(userId: string): Promise<Record<string, 'right' | 'left'>> {
  try {
    const raw = await AsyncStorage.getItem(K.swipes(userId));
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export async function saveSwipes(userId: string, swipes: Record<string, 'right' | 'left'>): Promise<void> {
  await AsyncStorage.setItem(K.swipes(userId), JSON.stringify(swipes));
}

export async function loadMessages(userId: string): Promise<Record<string, Message[]>> {
  try {
    const raw = await AsyncStorage.getItem(K.messages(userId));
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export async function saveMessages(userId: string, msgs: Record<string, Message[]>): Promise<void> {
  await AsyncStorage.setItem(K.messages(userId), JSON.stringify(msgs));
}
