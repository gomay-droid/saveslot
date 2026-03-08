import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { Game } from '../types/game';

function storageKey(userId: string) {
  return `gamevault_games_${userId}`;
}

interface GamesContextValue {
  games: Game[];
  addGame: (game: Omit<Game, 'id'>) => void;
  updateGame: (id: string, data: Partial<Game>) => void;
  setGames: React.Dispatch<React.SetStateAction<Game[]>>;
  mergeSteamGames: (steamGames: Omit<Game, 'id' | 'platform' | 'status'>[]) => void;
}

const GamesContext = createContext<GamesContextValue | null>(null);

function loadGames(userId: string): Game[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGames(userId: string, games: Game[]) {
  localStorage.setItem(storageKey(userId), JSON.stringify(games));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

interface GamesProviderProps {
  children: ReactNode;
  userId: string;
}

export function GamesProvider({ children, userId }: GamesProviderProps) {
  const [games, setGamesState] = useState<Game[]>(() => loadGames(userId));

  useEffect(() => {
    setGamesState(loadGames(userId));
  }, [userId]);

  useEffect(() => {
    saveGames(userId, games);
  }, [userId, games]);

  const addGame = useCallback((game: Omit<Game, 'id'>) => {
    setGamesState((prev) => [...prev, { ...game, id: generateId() }]);
  }, []);

  const updateGame = useCallback((id: string, data: Partial<Game>) => {
    setGamesState((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...data } : g))
    );
  }, []);

  const mergeSteamGames = useCallback((steamGames: Omit<Game, 'id' | 'platform' | 'status'>[]) => {
    setGamesState((prev) => {
      const byKey = new Map<string, Game>();
      for (const g of prev) {
        byKey.set(g.external_id ?? g.id, g);
      }
      for (const sg of steamGames) {
        const key = sg.external_id ?? `manual_${sg.name}`;
        const existing = byKey.get(key);
        if (existing) {
          byKey.set(key, {
            ...existing,
            playtime_forever: sg.playtime_forever ?? existing.playtime_forever,
            achievements_earned: sg.achievements_earned ?? existing.achievements_earned,
            achievements_total: sg.achievements_total ?? existing.achievements_total,
          });
        } else {
          byKey.set(key, {
            ...sg,
            id: generateId(),
            platform: 'Steam',
            status: 'Jogando',
            source: 'steam',
          });
        }
      }
      return Array.from(byKey.values());
    });
  }, []);

  const setGames = setGamesState;

  return (
    <GamesContext.Provider value={{ games, addGame, updateGame, setGames, mergeSteamGames }}>
      {children}
    </GamesContext.Provider>
  );
}

export function useGames() {
  const ctx = useContext(GamesContext);
  if (!ctx) throw new Error('useGames must be used within GamesProvider');
  return ctx;
}
