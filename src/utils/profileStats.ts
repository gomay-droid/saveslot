import type { Game } from '../types/game';

export interface ProfileStats {
  total: number;
  zerados: number;
  jogando: number;
  pausado: number;
  dropado: number;
  totalHoras: number;
  totalConquistas: number;
  mediaNota: number | null;
}

export function calcProfileStats(games: Game[]): ProfileStats {
  const total = games.length;
  const zerados = games.filter((g) => g.status === 'Zerado').length;
  const jogando = games.filter((g) => g.status === 'Jogando').length;
  const pausado = games.filter((g) => g.status === 'Pausado').length;
  const dropado = games.filter((g) => g.status === 'Dropado').length;

  const totalHoras = games.reduce((acc, g) => acc + (g.playtime_forever ?? 0), 0);
  const totalConquistas = games.reduce((acc, g) => acc + (g.achievements_earned ?? 0), 0);

  const gamesComNota = games.filter((g) => g.note != null);
  const mediaNota =
    gamesComNota.length > 0
      ? gamesComNota.reduce((acc, g) => acc + (g.note ?? 0), 0) / gamesComNota.length
      : null;

  return {
    total,
    zerados,
    jogando,
    pausado,
    dropado,
    totalHoras,
    totalConquistas,
    mediaNota: mediaNota != null ? Math.round(mediaNota * 10) / 10 : null,
  };
}

export function getTopGamesByHours(games: Game[], limit = 5): Game[] {
  const withHours = games.filter((g) => (g.playtime_forever ?? 0) > 0);
  if (withHours.length > 0) {
    return [...withHours]
      .sort((a, b) => (b.playtime_forever ?? 0) - (a.playtime_forever ?? 0))
      .slice(0, limit);
  }
  // Fallback: top 5 por nota quando não há horas
  const withNote = games.filter((g) => g.note != null);
  if (withNote.length > 0) {
    return [...withNote]
      .sort((a, b) => (b.note ?? 0) - (a.note ?? 0))
      .slice(0, limit);
  }
  return games.slice(0, limit);
}
