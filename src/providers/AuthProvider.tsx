import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { AuthContext, type AuthState } from '../hooks/auth-context';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    isEmailVerified: false,
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setState({
        user: session?.user ?? null,
        session,
        loading: false,
        isEmailVerified: session?.user?.email_confirmed_at != null,
      });
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_, session) => {
      setState({
        user: session?.user ?? null,
        session,
        loading: false,
        isEmailVerified: session?.user?.email_confirmed_at != null,
      });
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await supabase.auth.signInWithPassword({ email, password });
    return {
      error: result.error,
      user: result.data.user ?? null,
      session: result.data.session ?? null,
    };
  }, []);

  const signInWithMagicLink = useCallback(async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    return {
      error,
      success: !error,
    };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, fullName: string, role: 'coach' | 'parent') => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName, role },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        return { error, user: null, session: null, needsVerification: false };
      }

      return {
        error: null,
        user: data.user,
        session: data.session,
        needsVerification: !data.session?.user?.email_confirmed_at,
      };
    },
    []
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(
    async (fullName: string, avatarUrl?: string) => {
      if (!state.user) throw new Error('No user logged in');

      const { error } = await supabase.auth.updateUser({
        data: { full_name: fullName, ...(avatarUrl && { avatar_url: avatarUrl }) },
      });
      if (error) throw error;

      await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          ...(avatarUrl && { avatar_url: avatarUrl }),
        })
        .eq('id', state.user.id);
    },
    [state.user]
  );

  const setPassword = useCallback(async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  }, []);

  const resendVerification = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    return {
      error,
      success: !error,
    };
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
    });
    return {
      error,
      success: !error,
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        session: state.session,
        loading: state.loading,
        isEmailVerified: state.isEmailVerified,
        signIn,
        signInWithMagicLink,
        signUp,
        signOut,
        updateProfile,
        setPassword,
        resendVerification,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
