// Em dev o Vite faz proxy de /api para o backend; em prod use VITE_API_URL
const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Em produção, o "Entrar com Steam" só funciona se VITE_API_URL estiver definida
 * no ambiente de build (ex.: variáveis de ambiente na Vercel) apontando para a URL do backend.
 */
export function isSteamBackendConfigured(): boolean {
  if (typeof window === 'undefined') return !!import.meta.env.VITE_API_URL;
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  if (isLocalhost) return true;
  return !!import.meta.env.VITE_API_URL;
}

export function getSteamBackendMessage(): string | null {
  if (isSteamBackendConfigured()) return null;
  return 'Entrar com Steam exige o backend configurado. Hospede a API (pasta server/) em Railway, Render ou similar e defina VITE_API_URL nas variáveis de ambiente do seu deploy (ex.: Vercel) com a URL do backend. Use login por email ou adicione jogos manualmente enquanto isso.';
}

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

export function getSteamAuthUrl(): string | null {
  if (!isSteamBackendConfigured()) return null;
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  return `${base}/api/auth/steam`;
}
