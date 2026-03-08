import { useState, useCallback, useEffect } from 'react';
import type { Game } from '../types/game';
import { GameCard } from '../components/GameCard';
import { AddGameModal } from '../components/AddGameModal';
import { useGames } from '../context/GamesContext';
import { useConnection } from '../context/ConnectionContext';
import { fetchSteamSync } from '../api/client';
import './Home.css';

const STEAM_JUST_CONNECTED_KEY = 'gamevault_steam_just_connected';

export function Home() {
  const { games, addGame, updateGame, mergeSteamGames } = useGames();
  const { steamId, steamConnected } = useConnection();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncSteam = useCallback(async () => {
    if (!steamId) return;
    setSyncing(true);
    setSyncMessage(null);
    try {
      const { games: steamGames, private: isPrivate, message } = await fetchSteamSync(steamId);
      if (isPrivate && message) {
        setSyncMessage(message);
      } else {
        mergeSteamGames(steamGames);
        setSyncMessage(null);
      }
    } catch (err) {
      setSyncMessage(err instanceof Error ? err.message : 'Erro ao sincronizar');
    } finally {
      setSyncing(false);
    }
  }, [steamId, mergeSteamGames]);

  // Ao entrar com Steam, sincronizar jogos automaticamente
  useEffect(() => {
    if (!steamId || !steamConnected) return;
    if (sessionStorage.getItem(STEAM_JUST_CONNECTED_KEY) !== '1') return;
    sessionStorage.removeItem(STEAM_JUST_CONNECTED_KEY);
    (async () => {
      setSyncing(true);
      setSyncMessage(null);
      try {
        const { games: steamGames, private: isPrivate, message } = await fetchSteamSync(steamId);
        if (isPrivate && message) {
          setSyncMessage(message);
        } else {
          mergeSteamGames(steamGames);
        }
      } catch (err) {
        setSyncMessage(err instanceof Error ? err.message : 'Erro ao sincronizar');
      } finally {
        setSyncing(false);
      }
    })();
  }, [steamId, steamConnected, mergeSteamGames]);

  return (
    <section className="home">
      <div className="home__header">
        <h1 className="home__title">Meus Jogos</h1>
        {games.length > 0 && (
          <p className="home__count">{games.length} jogos registrados</p>
        )}
      </div>

      {steamConnected && (
        <div className="home__sync-area">
          <button
            type="button"
            className="home__sync-btn"
            onClick={handleSyncSteam}
            disabled={syncing}
          >
            {syncing ? 'Sincronizando...' : 'Sincronizar Steam'}
          </button>
          {syncMessage && (
            <p className="home__sync-msg">{syncMessage}</p>
          )}
        </div>
      )}

      {games.length === 0 ? (
        <div className="home__empty">
          <span className="home__empty-icon" aria-hidden>🎮</span>
          <p className="home__empty-text">Nenhum jogo adicionado ainda</p>
          <p className="home__empty-hint">
            {steamConnected
              ? 'Conecte sua Steam e clique em "Sincronizar Steam" ou adicione jogos manualmente.'
              : 'Conecte sua Steam no Perfil ou adicione jogos manualmente.'}
          </p>
        </div>
      ) : (
        <ul className="home__list">
          {games.map((game) => (
            <li key={game.id}>
              <GameCard game={game} onEdit={setEditingGame} />
            </li>
          ))}
        </ul>
      )}

      <button className="home__add-btn" onClick={() => { setEditingGame(null); setModalOpen(true); }}>
        <span aria-hidden>➕</span>
        Adicionar Jogo
      </button>

      <AddGameModal
        isOpen={modalOpen || !!editingGame}
        onClose={() => {
          setModalOpen(false);
          setEditingGame(null);
        }}
        onSave={addGame}
        editGame={editingGame}
        onUpdate={(id, data) => {
          updateGame(id, data);
          setEditingGame(null);
        }}
      />
    </section>
  );
}
