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
  isDemo: boolean;
  authReady: boolean;
  signInOpen: boolean;
  pendingDestination: PendingDestination | null;
  openSignIn: (destination?: PendingDestination | null) => void;
  closeSignIn: () => void;
  setPendingDestination: (destination: PendingDestination | null) => void;
  clearPendingDestination: () => void;
  enterDemo: (destination?: PendingDestination | null) => void;
  signOut: () => Promise<void>;
  isConfigured: boolean;
  phoneAuthEnabled: boolean;
}

const DEMO_USER = {
  id: 'demo-user',
  email: 'demo@inception.study',
  aud: 'authenticated',
  role: 'authenticated',
  app_metadata: {},
  user_metadata: {},
  created_at: '2026-01-01T00:00:00.000Z',
} as User;

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [demoActive, setDemoActive] = useState(false);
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
        const next = data.session?.user ?? null;
        setSessionUser(next);
        if (next) setDemoActive(false);
        setAuthReady(true);
      })
      .catch(() => {
        if (!mounted) return;
        setSessionUser(null);
        setAuthReady(true);
      });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setSessionUser(nextUser);
      if (nextUser) setDemoActive(false);
      setAuthReady(true);
      if (event === 'SIGNED_OUT') {
        setDemoActive(false);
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

  const enterDemo = useCallback(
    (destination?: PendingDestination | null) => {
      if (sessionUser) return;
      setPendingDestination(destination ?? { route: 'study', section: 'overview' });
      setSignInOpen(false);
      setDemoActive(true);
    },
    [sessionUser],
  );

  const signOut = useCallback(async () => {
    setPendingDestination(null);
    setSignInOpen(false);
    if (demoActive && !sessionUser) {
      setDemoActive(false);
      return;
    }
    setDemoActive(false);
    if (!supabase) {
      setSessionUser(null);
      return;
    }
    await supabase.auth.signOut();
  }, [demoActive, sessionUser]);

  const isDemo = demoActive && !sessionUser;
  const user = sessionUser ?? (demoActive ? DEMO_USER : null);

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemo,
        authReady: authReady || demoActive,
        signInOpen,
        pendingDestination,
        openSignIn,
        closeSignIn,
        setPendingDestination,
        clearPendingDestination,
        enterDemo,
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
