import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from '../lib/supabase';

export interface AuthUser {
  id: string;
  email: string | undefined;
  nickname: string;
  /** ID do avatar pré-definido (ex: 'controller') */
  avatarId?: string;
  /** URL da foto de perfil (upload), data URL ou URL remota */
  avatarPhotoUrl?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (nickname: string, email: string, password: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<AuthUser, 'nickname' | 'avatarId' | 'avatarPhotoUrl'>>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_KEY = 'gamevault_demo_user';
const STEAM_JUST_CONNECTED_KEY = 'gamevault_steam_just_connected';

function steamIdStorageKey(userId: string) {
  return `gamevault_steam_id_${userId}`;
}

function toAuthUser(u: User): AuthUser {
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: u.id,
    email: u.email ?? undefined,
    nickname: (meta.nickname as string) || u.email?.split('@')[0] || 'Gamer',
    avatarId: meta.avatarId as string | undefined,
    avatarPhotoUrl: meta.avatarPhotoUrl as string | undefined,
  };
}

function loadDemoUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => loadDemoUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setLoading(false);
      return;
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ? toAuthUser(session.user) : loadDemoUser());
    });
    const t = setTimeout(() => setLoading(false), 2000);
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        if (session?.user) setUser(toAuthUser(session.user));
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(t);
        setLoading(false);
      });
    return () => {
      clearTimeout(t);
      subscription.unsubscribe();
    };
  }, []);

  // Ao retornar da Steam sem estar logado: criar sessão "Entrar com Steam" e redirecionar
  useEffect(() => {
    if (loading || user !== null) return;
    const params = new URLSearchParams(window.location.search);
    const steamId = params.get('steamId');
    const steamError = params.get('steam_error');
    if (steamError) {
      try {
        sessionStorage.setItem('gamevault_steam_login_error', decodeURIComponent(steamError));
      } catch {}
      window.history.replaceState({}, '', window.location.pathname + (window.location.hash || ''));
      return;
    }
    if (!steamId) return;
    const steamUser: AuthUser = {
      id: `steam_${steamId}`,
      email: undefined,
      nickname: 'Steam Gamer',
    };
    try {
      localStorage.setItem(DEMO_KEY, JSON.stringify(steamUser));
      localStorage.setItem(steamIdStorageKey(steamUser.id), steamId);
      sessionStorage.setItem(STEAM_JUST_CONNECTED_KEY, '1');
    } catch {}
    setUser(steamUser);
    window.history.replaceState({}, '', window.location.pathname + '#/');
  }, [loading, user]);

  const login = useCallback(async (email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      const demo: AuthUser = {
        id: 'demo_' + Date.now(),
        email,
        nickname: email.split('@')[0] || 'Gamer',
      };
      localStorage.setItem(DEMO_KEY, JSON.stringify(demo));
      setUser(demo);
      return {};
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return {};
  }, []);

  const signup = useCallback(async (nickname: string, email: string, password: string) => {
    const supabase = getSupabase();
    if (!supabase) {
      const demo: AuthUser = {
        id: 'demo_' + Date.now(),
        email,
        nickname: nickname || email.split('@')[0] || 'Gamer',
      };
      localStorage.setItem(DEMO_KEY, JSON.stringify(demo));
      setUser(demo);
      return {};
    }
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nickname } },
    });
    if (error) return { error: error.message };
    return {};
  }, []);

  const logout = useCallback(async () => {
    const supabase = getSupabase();
    if (supabase) await supabase.auth.signOut();
    localStorage.removeItem(DEMO_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<Pick<AuthUser, 'nickname' | 'avatarId' | 'avatarPhotoUrl'>>) => {
    const supabase = getSupabase();
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updates };
      if (!supabase) {
        try {
          localStorage.setItem(DEMO_KEY, JSON.stringify(next));
        } catch {}
        return next;
      }
      supabase.auth.updateUser({ data: updates }).catch(() => {});
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
