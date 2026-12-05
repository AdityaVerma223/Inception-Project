import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import type { RouteId, StudySectionSlug } from '@/content';
import { ENABLE_PHONE_AUTH, isSupabaseConfigured, supabase } from './supabase';

export type NormalizedIdentifier =
  | { kind: 'email'; value: string }
  | { kind: 'phone'; value: string }
  | { kind: 'invalid'; error: string };

export interface PendingDestination {
  route: RouteId;
  section?: StudySectionSlug;
  hash?: string;
}

export function normalizeAuthIdentifier(raw: string): NormalizedIdentifier {
  const trimmed = raw.trim();
  if (!trimmed) return { kind: 'invalid', error: 'Please enter your email or phone number.' };
  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    return ok ? { kind: 'email', value: email } : { kind: 'invalid', error: 'Enter a valid email address.' };
  }
  const compact = trimmed.replace(/[\s\-().]/g, '');
  if (/^\d{10}$/.test(compact)) {
    return { kind: 'phone', value: `+91${compact}` };
  }
  if (/^0\d{10}$/.test(compact)) {
    return { kind: 'phone', value: `+91${compact.slice(1)}` };
  }
  if (/^\+[1-9]\d{6,14}$/.test(compact)) {
    return { kind: 'phone', value: compact };
  }
  if (/^[1-9]\d{6,14}$/.test(compact)) {
    return { kind: 'phone', value: `+${compact}` };
  }
  return { kind: 'invalid', error: 'Enter a valid email or phone number.' };
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  signInOpen: boolean;
  pendingDestination: PendingDestination | null;
  openSignIn: (destination?: PendingDestination | null) => void;
  closeSignIn: () => void;
  setPendingDestination: (destination: PendingDestination | null) => void;
  clearPendingDestination: () => void;
  signOut: () => Promise<void>;
  isConfigured: boolean;
  phoneAuthEnabled: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!supabase);
  const [signInOpen, setSignInOpen] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<PendingDestination | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setUser(data.session?.user ?? null);
        setAuthReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setUser(null);
        setAuthReady(true);
      });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setAuthReady(true);
      if (event === 'SIGNED_OUT') {
        setPendingDestination(null);
        setSignInOpen(false);
      }
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const openSignIn = useCallback((destination?: PendingDestination | null) => {
    if (destination !== undefined) {
      setPendingDestination(destination);
    }
    setSignInOpen(true);
  }, []);

  const closeSignIn = useCallback(() => {
    setSignInOpen(false);
    setPendingDestination(null);
  }, []);

  const clearPendingDestination = useCallback(() => {
    setPendingDestination(null);
  }, []);

  const signOut = useCallback(async () => {
    setPendingDestination(null);
    setSignInOpen(false);
    if (!supabase) {
      setUser(null);
      return;
    }
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        signInOpen,
        pendingDestination,
        openSignIn,
        closeSignIn,
        setPendingDestination,
        clearPendingDestination,
        signOut,
        isConfigured: isSupabaseConfigured,
        phoneAuthEnabled: ENABLE_PHONE_AUTH,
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
