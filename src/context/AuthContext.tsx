import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabase } from '../lib/supabase';
import { env } from '../lib/env';

export interface CustomerProfileRow {
  id: string;
  displayName: string;
  email: string;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: CustomerProfileRow | null;
  loading: boolean;
  configured: boolean;
  isRecovery: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  updateProfileName: (displayName: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'That email or password was not recognised. Please check and try again.';
  if (m.includes('already registered') || m.includes('already exists'))
    return 'An account with this email already exists. Try signing in instead.';
  if (m.includes('password should be') || m.includes('weak password'))
    return 'Please choose a stronger password (at least 6 characters).';
  if (m.includes('email rate limit') || m.includes('rate limit'))
    return 'Too many attempts — please wait a moment and try again.';
  if (m.includes('network') || m.includes('fetch'))
    return 'Connection problem. Please check your internet and try again.';
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabase();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<CustomerProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRecovery, setIsRecovery] = useState(false);

  const loadProfile = useCallback(
    async (u: User | null) => {
      if (!u || !supabase) {
        setProfile(null);
        return;
      }
      const { data } = await supabase.from('profiles').select('id, display_name').eq('id', u.id).maybeSingle();
      setProfile({
        id: u.id,
        displayName:
          (data?.display_name as string | undefined) ??
          (u.user_metadata?.display_name as string | undefined) ??
          u.email?.split('@')[0] ??
          'My account',
        email: u.email ?? '',
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      await loadProfile(data.session?.user ?? null);
      if (mounted) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, sess) => {
      if (!mounted) return;
      setSession(sess);
      setUser(sess?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') setIsRecovery(true);
      await loadProfile(sess?.user ?? null);
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string) => {
      if (!supabase) return { error: 'Accounts are not available right now.', needsConfirmation: false };
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) return { error: friendlyError(error.message), needsConfirmation: false };
      return { error: null, needsConfirmation: !data.session };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) return { error: 'Accounts are not available right now.' };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: friendlyError(error.message) };
      return { error: null };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const signOut = useCallback(async () => {
    setIsRecovery(false);
    await supabase?.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  }, [supabase]);

  const requestPasswordReset = useCallback(
    async (email: string) => {
      if (!supabase) return { error: 'Accounts are not available right now.' };
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/update-password`,
      });
      if (error) return { error: friendlyError(error.message) };
      return { error: null };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const updatePassword = useCallback(
    async (password: string) => {
      if (!supabase) return { error: 'Accounts are not available right now.' };
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return { error: friendlyError(error.message) };
      setIsRecovery(false);
      return { error: null };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const updateProfileName = useCallback(
    async (displayName: string) => {
      if (!supabase || !user) return { error: 'Please sign in to update your profile.' };
      const { error } = await supabase.from('profiles').update({ display_name: displayName }).eq('id', user.id);
      if (error) return { error: friendlyError(error.message) };
      await supabase.auth.updateUser({ data: { display_name: displayName } });
      await loadProfile(user);
      return { error: null };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user],
  );

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      loading,
      configured: env.supabaseConfigured,
      isRecovery,
      signUp,
      signIn,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfileName,
      refreshProfile,
    }),
    [user, session, profile, loading, isRecovery, signUp, signIn, signOut, requestPasswordReset, updatePassword, updateProfileName, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
