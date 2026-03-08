import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useConnection } from '../context/ConnectionContext';
import { useGames } from '../context/GamesContext';
import { ProviderConnectionCard } from '../components/ProviderConnectionCard';
import { ProfileAvatarModal } from '../components/ProfileAvatarModal';
import { PROVIDERS, getProviderStatus } from '../providers/registry';
import { isSteamBackendConfigured, getSteamBackendMessage } from '../api/client';
import { calcProfileStats, getTopGamesByHours } from '../utils/profileStats';
import { getAvatarById } from '../data/avatars';
import type { ProviderId } from '../types/provider';
import type { Game } from '../types/game';
import './Profile.css';

const statusColors: Record<Game['status'], string> = {
  Zerado: '#166534',
  Jogando: '#1e40af',
  Pausado: '#854d0e',
  Dropado: '#7f1d1d',
};

export function Profile() {
  const { user, logout } = useAuth();
  const { steamConnected, connectProvider, disconnectProvider } = useConnection();
  const { games } = useGames();
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);

  const avatarContent = user?.avatarPhotoUrl ? (
    <img src={user.avatarPhotoUrl} alt="" className="profile__avatar-img" />
  ) : (
    <span className="profile__avatar-emoji" aria-hidden>
      {user?.avatarId ? (getAvatarById(user.avatarId)?.emoji ?? '👤') : '👤'}
    </span>
  );

  const stats = calcProfileStats(games);
  const topGames = getTopGamesByHours(games, 5);

  const providerIds: ProviderId[] = ['steam', 'playstation'];

  const statCards = [
    { icon: '🎮', value: stats.total, label: 'Total' },
    { icon: '🏆', value: stats.zerados, label: 'Zerados' },
    { icon: '▶️', value: stats.jogando, label: 'Jogando' },
    { icon: '⏸️', value: stats.pausado, label: 'Pausado' },
    { icon: '⏹️', value: stats.dropado, label: 'Dropado' },
    { icon: '⏱️', value: formatHours(stats.totalHoras), label: 'Horas' },
    { icon: '🏅', value: stats.totalConquistas, label: 'Conquistas' },
    ...(stats.mediaNota != null
      ? [{ icon: '★', value: stats.mediaNota.toFixed(1), label: 'Média' }]
      : []),
  ];

  return (
    <section className="profile">
      <h1 className="profile__title">Meu Perfil</h1>

      <div className="profile__card profile__card--header">
        <button
          type="button"
          className="profile__avatar-wrap"
          onClick={() => setAvatarModalOpen(true)}
          aria-label="Alterar foto de perfil"
        >
          <div className="profile__avatar">
            {avatarContent}
          </div>
          <span className="profile__avatar-edit">Alterar</span>
        </button>
        <h2 className="profile__name">{user?.nickname ?? 'Gamer'}</h2>
        <p className="profile__subtitle">{user?.email ?? '@gamer_vault'}</p>
        <button type="button" className="profile__logout" onClick={logout}>
          Sair
        </button>
      </div>

      {avatarModalOpen && (
        <ProfileAvatarModal onClose={() => setAvatarModalOpen(false)} />
      )}

      <div className="profile__card">
        <h3 className="profile__section-title">ESTATÍSTICAS</h3>
        <div className="profile__stats-grid">
          {statCards.map((card) => (
            <div key={card.label} className="profile__stat-card">
              <span className="profile__stat-icon" aria-hidden>
                {card.icon}
              </span>
              <span className="profile__stat-value">{card.value}</span>
              <span className="profile__stat-label">{card.label}</span>
            </div>
          ))}
        </div>
      </div>

      {topGames.length > 0 && (
        <div className="profile__card">
          <h3 className="profile__section-title">
            TOP 5 — {games.some((g) => (g.playtime_forever ?? 0) > 0) ? 'Mais Horas' : 'Por Nota'}
          </h3>
          <ul className="profile__top-list">
            {topGames.map((game, i) => (
              <li key={game.id} className="profile__top-item">
                <span className="profile__top-rank">{i + 1}</span>
                <div className="profile__top-info">
                  <span className="profile__top-name">{game.name}</span>
                  <span className="profile__top-meta">
                    {game.platform}
                    {game.year && ` · ${game.year}`}
                    {game.playtime_forever != null && (
                      <span className="profile__top-hours">
                        · {game.playtime_forever}h
                      </span>
                    )}
                  </span>
                </div>
                {game.note != null && (
                  <span className="profile__top-rating">★ {game.note}</span>
                )}
                <span
                  className="profile__top-status"
                  style={{ backgroundColor: statusColors[game.status] }}
                >
                  {game.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="profile__card">
        <h3 className="profile__section-title">CONTAS CONECTADAS</h3>
        <p className="profile__section-desc">
          Conecte suas contas para sincronizar jogos automaticamente.
        </p>
        {getSteamBackendMessage() && (
          <p className="profile__steam-hint">{getSteamBackendMessage()}</p>
        )}
        <div className="profile__providers">
          {providerIds.map((id) => {
            const provider = PROVIDERS[id];
            const status = getProviderStatus(id, steamConnected);
            const steamUnavailable = id === 'steam' && !isSteamBackendConfigured();
            return (
              <ProviderConnectionCard
                key={id}
                providerId={id}
                name={provider.name}
                icon={provider.icon}
                status={status}
                credentialsConfigured={provider.credentialsConfigured}
                onConnect={() => connectProvider(id)}
                onDisconnect={() => disconnectProvider(id)}
                connectDisabled={steamUnavailable}
              />
            );
          })}
        </div>
      </div>

      <div className="profile__card">
        <h3 className="profile__section-title">Sobre o SaveSlot</h3>
        <p className="profile__text">
          Registre todos os jogos que você já jogou ao longo da vida.
          Mantenha seu acervo organizado por plataforma, status e nota.
        </p>
      </div>
    </section>
  );
}

function formatHours(h: number): string {
  if (h < 1) return h.toFixed(0);
  if (h < 100) return h.toFixed(1);
  return Math.round(h).toString();
}
