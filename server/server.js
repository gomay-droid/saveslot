import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import passport from 'passport';
import { Strategy as SteamStrategy } from 'passport-steam';

const app = express();
const PORT = process.env.PORT || 3001;
const STEAM_API_KEY = process.env.STEAM_API_KEY;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const API_BASE = process.env.API_BASE || `http://localhost:${String(PORT)}`;

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json());

// Steam OpenID - returnURL e realm devem ser do mesmo domínio (backend)
passport.use(
  new SteamStrategy(
    {
      returnURL: `${API_BASE}/api/auth/steam/callback`,
      realm: `${API_BASE}/`,
      apiKey: STEAM_API_KEY,
    },
    (identifier, profile, done) => {
      let steamId = profile?.id || profile?._json?.steamid;
      if (!steamId && typeof identifier === 'string') {
        const match = identifier.match(/\/id\/(\d+)$/);
        if (match) steamId = match[1];
      }
      return done(null, { steamId, profile });
    }
  )
);

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

app.use(passport.initialize());

// Iniciar login Steam - redireciona para Steam
app.get('/api/auth/steam', (req, res, next) => {
  passport.authenticate('steam')(req, res, next);
});

// Callback Steam - redireciona para frontend com steamId
app.get('/api/auth/steam/callback', (req, res, next) => {
  passport.authenticate('steam', (err, user) => {
    if (err) {
      return res.redirect(`${FRONTEND_URL}?steam_error=${encodeURIComponent(err.message)}`);
    }
    if (!user?.steamId) {
      return res.redirect(`${FRONTEND_URL}?steam_error=Usuario+nao+identificado`);
    }
    res.redirect(`${FRONTEND_URL}?steamId=${user.steamId}`);
  })(req, res, next);
});

// Proxy seguro - GetOwnedGames
app.get('/api/steam/games', async (req, res) => {
  const { steamId } = req.query;
  if (!steamId) {
    return res.status(400).json({ error: 'steamId obrigatório' });
  }
  if (!STEAM_API_KEY) {
    return res.status(500).json({ error: 'API Key não configurada' });
  }

  try {
    const url = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${STEAM_API_KEY}&steamid=${steamId}&include_played_free_games=1&format=json`;
    const resp = await fetch(url);
    const data = await resp.json();

    if (data.response?.games === undefined) {
      // Biblioteca privada ou erro
      if (data.response?.game_count === 0 && !data.response?.games) {
        return res.json({
          games: [],
          private: true,
          message: 'Sua biblioteca Steam está configurada como privada. Altere nas configurações de privacidade do Steam para importar automaticamente. Você pode continuar adicionando jogos manualmente.',
        });
      }
      return res.json({ games: [], private: false });
    }

    const games = data.response.games.map((g) => ({
      external_id: String(g.appid),
      name: g.name || 'Jogo desconhecido',
      playtime_forever: Math.round((g.playtime_forever || 0) / 60 * 10) / 10, // minutos → horas
      source: 'steam',
    }));

    res.json({ games, private: false });
  } catch (err) {
    console.error('Steam API error:', err);
    res.status(502).json({ error: 'Erro ao buscar jogos da Steam' });
  }
});

// Proxy seguro - GetPlayerAchievements (para um jogo)
app.get('/api/steam/achievements', async (req, res) => {
  const { steamId, appId } = req.query;
  if (!steamId || !appId) {
    return res.status(400).json({ error: 'steamId e appId obrigatórios' });
  }
  if (!STEAM_API_KEY) {
    return res.status(500).json({ error: 'API Key não configurada' });
  }

  try {
    const url = `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/?key=${STEAM_API_KEY}&steamid=${steamId}&appid=${appId}`;
    const resp = await fetch(url);
    const data = await resp.json();

    if (data.playerstats?.achievements === undefined) {
      return res.json({
        achievements_earned: 0,
        achievements_total: 0,
        private: data.playerstats === undefined,
      });
    }

    const achievements = data.playerstats.achievements;
    const earned = achievements.filter((a) => a.achieved === 1).length;

    res.json({
      achievements_earned: earned,
      achievements_total: achievements.length,
      private: false,
    });
  } catch (err) {
    console.error('Steam Achievements API error:', err);
    res.status(502).json({ error: 'Erro ao buscar conquistas' });
  }
});

// Sincronização completa: jogos + conquistas
app.get('/api/steam/sync', async (req, res) => {
  const { steamId } = req.query;
  if (!steamId) {
    return res.status(400).json({ error: 'steamId obrigatório' });
  }
  if (!STEAM_API_KEY) {
    return res.status(500).json({ error: 'API Key não configurada' });
  }

  try {
    const gamesUrl = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${STEAM_API_KEY}&steamid=${steamId}&include_played_free_games=1&format=json`;
    const gamesResp = await fetch(gamesUrl);
    const gamesData = await gamesResp.json();

    if (gamesData.response?.games === undefined) {
      if (gamesData.response?.game_count === 0 && !gamesData.response?.games) {
        return res.json({
          games: [],
          private: true,
          message: 'Sua biblioteca Steam está configurada como privada.',
        });
      }
      return res.json({ games: [], private: false });
    }

    const games = gamesData.response.games;
    const result = [];
    const BATCH_SIZE = 5;
    const DELAY_MS = 250;

    for (let i = 0; i < games.length; i += BATCH_SIZE) {
      const batch = games.slice(i, i + BATCH_SIZE);
      const withAchievements = await Promise.all(
        batch.map(async (g) => {
          try {
            const achUrl = `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/?key=${STEAM_API_KEY}&steamid=${steamId}&appid=${g.appid}`;
            const achResp = await fetch(achUrl);
            const achData = await achResp.json();
            let earned = 0;
            let total = 0;
            if (achData.playerstats?.achievements) {
              total = achData.playerstats.achievements.length;
              earned = achData.playerstats.achievements.filter((a) => a.achieved === 1).length;
            }
            return {
              external_id: String(g.appid),
              name: g.name || 'Jogo desconhecido',
              playtime_forever: Math.round((g.playtime_forever || 0) / 60 * 10) / 10,
              source: 'steam',
              achievements_earned: earned,
              achievements_total: total,
            };
          } catch {
            return {
              external_id: String(g.appid),
              name: g.name || 'Jogo desconhecido',
              playtime_forever: Math.round((g.playtime_forever || 0) / 60 * 10) / 10,
              source: 'steam',
              achievements_earned: 0,
              achievements_total: 0,
            };
          }
        })
      );
      result.push(...withAchievements);
      if (i + BATCH_SIZE < games.length) {
        await new Promise((r) => setTimeout(r, DELAY_MS));
      }
    }

    res.json({ games: result, private: false });
  } catch (err) {
    console.error('Steam sync error:', err);
    res.status(502).json({ error: 'Erro ao sincronizar com Steam' });
  }
});

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
  if (!STEAM_API_KEY) {
    console.warn('AVISO: STEAM_API_KEY não definida. Crie .env na raiz do projeto com STEAM_API_KEY (veja COMO_ATIVAR_STEAM.md)');
  }
});
