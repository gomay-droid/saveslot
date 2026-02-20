// Em dev o Vite faz proxy de /api para o backend; em prod use VITE_API_URL
const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchSteamGames(steamId: string) {
  const res = await fetch(`${API_BASE}/api/steam/games?steamId=${encodeURIComponent(steamId)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao buscar jogos da Steam');
  }
  return res.json();
}

export async function fetchSteamSync(steamId: string) {
  const res = await fetch(`${API_BASE}/api/steam/sync?steamId=${encodeURIComponent(steamId)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Erro ao sincronizar com Steam');
  }
  return res.json();
}

export function getSteamAuthUrl() {
  // Login Steam redireciona; precisa da URL absoluta do backend
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  return `${base}/api/auth/steam`;
}
