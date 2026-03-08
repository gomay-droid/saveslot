import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { ProviderId } from '../types/provider';
import { getSteamAuthUrl } from '../api/client';

function steamIdKey(userId: string) {
  return `gamevault_steam_id_${userId}`;
}

interface ConnectionState {
  steamConnected: boolean;
  steamId: string | null;
}

interface ConnectionContextValue extends ConnectionState {
  connectProvider: (provider: ProviderId) => void;
  disconnectProvider: (provider: ProviderId) => void;
  steamId: string | null;
}

const ConnectionContext = createContext<ConnectionContextValue | null>(null);

interface ConnectionProviderProps {
  children: ReactNode;
  userId: string;
}

export function ConnectionProvider({ children, userId }: ConnectionProviderProps) {
  const [steamId, setSteamId] = useState<string | null>(() => localStorage.getItem(steamIdKey(userId)));

  const steamConnected = !!steamId;

  useEffect(() => {
    setSteamId(localStorage.getItem(steamIdKey(userId)));
  }, [userId]);

  useEffect(() => {
    if (steamId) {
      localStorage.setItem(steamIdKey(userId), steamId);
    } else {
      localStorage.removeItem(steamIdKey(userId));
    }
  }, [userId, steamId]);

  // Processar steamId da URL após redirect do Steam OpenID
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('steamId');
    const error = params.get('steam_error');
    if (error) {
      console.error('Steam auth error:', error);
    }
    if (id) {
      setSteamId(id);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const connectProvider = useCallback((provider: ProviderId) => {
    if (provider === 'steam') {
      const url = getSteamAuthUrl();
      if (url) window.location.href = url;
    }
  }, []);

  const disconnectProvider = useCallback((provider: ProviderId) => {
    if (provider === 'steam') {
      setSteamId(null);
    }
  }, []);

  return (
    <ConnectionContext.Provider
      value={{
        steamConnected,
        steamId,
        connectProvider,
        disconnectProvider,
      }}
    >
      {children}
    </ConnectionContext.Provider>
  );
}

export function useConnection() {
  const ctx = useContext(ConnectionContext);
  if (!ctx) {
    throw new Error('useConnection must be used within ConnectionProvider');
  }
  return ctx;
}
