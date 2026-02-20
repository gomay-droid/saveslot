import type { Game } from '../types/game';
import './GameCard.css';

interface GameCardProps {
  game: Game;
  onEdit?: (game: Game) => void;
}

const statusColors: Record<Game['status'], string> = {
  Zerado: '#166534',
  Jogando: '#1e40af',
  Pausado: '#854d0e',
  Dropado: '#7f1d1d',
};

export function GameCard({ game, onEdit }: GameCardProps) {
  return (
    <article className="game-card">
      <div className="game-card__header">
        <h3 className="game-card__name">{game.name}</h3>
        <div className="game-card__header-right">
          <span
            className="game-card__status"
            style={{ backgroundColor: statusColors[game.status] }}
          >
            {game.status}
          </span>
          {onEdit && (
            <button
              type="button"
              className="game-card__edit"
              onClick={() => onEdit(game)}
              title="Editar jogo"
              aria-label="Editar jogo"
            >
              ✏️
            </button>
          )}
        </div>
      </div>
      <p className="game-card__platform">
        {game.platform}
        {game.year != null && ` · ${game.year}`}
      </p>
      {(game.note != null || game.year != null || game.playtime_forever != null || (game.achievements_earned != null && game.achievements_total != null)) && (
        <div className="game-card__footer">
          {game.playtime_forever != null && (
            <span className="game-card__meta">{game.playtime_forever}h jogadas</span>
          )}
          {game.achievements_earned != null && game.achievements_total != null && (
            <span className="game-card__meta">
              🏆 {game.achievements_earned}/{game.achievements_total}
            </span>
          )}
          {game.note != null && (
            <span className="game-card__meta game-card__meta--rating">★ {game.note}</span>
          )}
        </div>
      )}
      {game.observations && (
        <p className="game-card__observations">{game.observations}</p>
      )}
    </article>
  );
}
