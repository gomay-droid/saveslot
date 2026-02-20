import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { ProviderId } from '../types/provider';
import { getSteamAuthUrl } from '../api/client';

const STEAM_ID_KEY = 'gamevault_steam_id';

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

function loadSteamId(): string | null {
  return localStorage.getItem(STEAM_ID_KEY);
}

export function ConnectionProvider({ children }: { children: ReactNode }) {
  const [steamId, setSteamId] = useState<string | null>(() => loadSteamId());

  const steamConnected = !!steamId;

  useEffect(() => {
    if (steamId) {
      localStorage.setItem(STEAM_ID_KEY, steamId);
    } else {
      localStorage.removeItem(STEAM_ID_KEY);
    }
  }, [steamId]);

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
      window.location.href = getSteamAuthUrl();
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
