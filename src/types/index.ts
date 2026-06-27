export type Sport = 'running' | 'pickleball' | 'tennis' | 'golf' | 'snowboarding' | 'skiing';
export type Gender = 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';

export const SPORTS: { key: Sport; label: string; emoji: string }[] = [
  { key: 'running', label: 'Running', emoji: '🏃' },
  { key: 'pickleball', label: 'Pickleball', emoji: '🏓' },
  { key: 'tennis', label: 'Tennis', emoji: '🎾' },
  { key: 'golf', label: 'Golf', emoji: '⛳' },
  { key: 'snowboarding', label: 'Snowboarding', emoji: '🏂' },
  { key: 'skiing', label: 'Skiing', emoji: '⛷️' },
];

export const GENDERS: { key: Gender; label: string }[] = [
  { key: 'male', label: 'Male' },
  { key: 'female', label: 'Female' },
  { key: 'non-binary', label: 'Non-binary' },
  { key: 'prefer-not-to-say', label: 'Prefer not to say' },
];

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  gender: Gender;
  age: number;
  zipCode: string;
  activities: Sport[];
  photo: string | null;
  education?: string;
  worksIn?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  latitude: number;
  longitude: number;
  googleId?: string;
  authProvider?: 'local' | 'google';
  // For demo: which mock users have pre-swiped right on any logged-in user
  preSwipedRight?: boolean;
}

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
  photo: string | null;
}

export interface Message {
  id: string;
  fromUserId: string;
  text: string;
  timestamp: number;
}

export type ToastType = 'success' | 'error' | 'info' | 'match';

export interface ToastPayload {
  message: string;
  type: ToastType;
  matchedUser?: User;
}
