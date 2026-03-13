import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isEmailVerified: boolean;
}

export interface AuthActions {
  signIn: (email: string, password: string) => Promise<{
    error: Error | null;
    user: User | null;
    session: Session | null;
  }>;
  signInWithMagicLink: (email: string) => Promise<{
    error: Error | null;
    success: boolean;
  }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
    role: 'coach' | 'parent'
  ) => Promise<{
    error: Error | null;
    user: User | null;
    session: Session | null;
    needsVerification: boolean;
  }>;
  signOut: () => Promise<void>;
  updateProfile: (fullName: string, avatarUrl?: string) => Promise<void>;
  setPassword: (newPassword: string) => Promise<void>;
  resendVerification: (email: string) => Promise<{
    error: Error | null;
    success: boolean;
  }>;
  resetPassword: (email: string) => Promise<{
    error: Error | null;
    success: boolean;
  }>;
}

export interface AuthContextType extends AuthState, AuthActions {}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
