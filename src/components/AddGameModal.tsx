import { useState, FormEvent, useEffect } from 'react';
import type { Game, GameStatus } from '../types/game';
import './AddGameModal.css';

const STATUS_OPTIONS: GameStatus[] = ['Zerado', 'Jogando', 'Pausado', 'Dropado'];

const PLATFORM_OPTIONS = [
  'PC',
  'Steam',
  'PlayStation 5',
  'PlayStation 4',
  'PlayStation 3',
  'PlayStation 2',
  'PlayStation',
  'Xbox Series X|S',
  'Xbox One',
  'Xbox 360',
  'Xbox',
  'Nintendo Switch',
  'Nintendo 3DS',
  'Nintendo Wii U',
  'Nintendo Wii',
  'Nintendo DS',
  'Nintendo GameCube',
  'Nintendo 64',
  'Super Nintendo',
  'Nintendo Entertainment System',
  'Sega Genesis / Mega Drive',
  'Sega Dreamcast',
  'Sega Saturn',
  'Atari',
  'Outro',
];

interface AddGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (game: Omit<Game, 'id'>) => void;
  editGame?: Game | null;
  onUpdate?: (id: string, data: Partial<Game>) => void;
}

export function AddGameModal({ isOpen, onClose, onSave, editGame, onUpdate }: AddGameModalProps) {
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState(PLATFORM_OPTIONS[0]);
  const [status, setStatus] = useState<GameStatus>('Jogando');
  const [playtimeHours, setPlaytimeHours] = useState('');
  const [note, setNote] = useState('');
  const [year, setYear] = useState('');
  const [observations, setObservations] = useState('');

  const isEdit = !!editGame;

  useEffect(() => {
    if (isOpen && editGame) {
      setName(editGame.name);
      setPlatform(editGame.platform);
      setStatus(editGame.status);
      setPlaytimeHours(editGame.playtime_forever != null ? String(editGame.playtime_forever) : '');
      setNote(editGame.note != null ? String(editGame.note) : '');
      setYear(editGame.year != null ? String(editGame.year) : '');
      setObservations(editGame.observations ?? '');
    } else if (isOpen && !editGame) {
      setName('');
      setPlatform(PLATFORM_OPTIONS[0]);
      setStatus('Jogando');
      setPlaytimeHours('');
      setNote('');
      setYear('');
      setObservations('');
    }
  }, [isOpen, editGame]);

  const getFormData = () => {
    const hours = playtimeHours ? Math.max(0, parseFloat(playtimeHours.replace(',', '.')) || 0) : undefined;
    return {
      name: name.trim(),
      platform: platform.trim(),
      status,
      playtime_forever: hours,
      note: note ? Math.min(10, Math.max(0, parseInt(note, 10) || 0)) : undefined,
      year: year ? parseInt(year, 10) : undefined,
      observations: observations.trim() || undefined,
    };
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !platform.trim()) return;

    const data = getFormData();

    if (isEdit && editGame && onUpdate) {
      onUpdate(editGame.id, { ...data, source: editGame.source });
      onClose();
      return;
    }

    onSave({
      ...data,
      source: 'manual',
    });

    setName('');
    setPlatform(PLATFORM_OPTIONS[0]);
    setStatus('Jogando');
    setPlaytimeHours('');
    setNote('');
    setYear('');
    setObservations('');
    onClose();
  };

  const handleClose = () => {
    if (!isEdit) {
      setName('');
      setPlatform(PLATFORM_OPTIONS[0]);
      setStatus('Jogando');
      setPlaytimeHours('');
      setNote('');
      setYear('');
      setObservations('');
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">{isEdit ? 'Editar Jogo' : 'Adicionar Jogo'}</h2>

        <form onSubmit={handleSubmit}>
          <label className="modal__label">Nome do jogo *</label>
          <input
            type="text"
            className="modal__input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: The Witcher 3"
          />

          <label className="modal__label">Plataforma *</label>
          <select
            className="modal__input modal__select"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            {!PLATFORM_OPTIONS.includes(platform) && platform && (
              <option value={platform}>{platform}</option>
            )}
            {PLATFORM_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          <label className="modal__label">Status</label>
          <div className="modal__status-row">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`modal__status-chip ${status === opt ? 'modal__status-chip--active' : ''}`}
                onClick={() => setStatus(opt)}
              >
                {opt}
              </button>
            ))}
          </div>

          <label className="modal__label">Horas jogadas</label>
          <input
            type="number"
            min="0"
            step="0.1"
            className="modal__input"
            value={playtimeHours}
            onChange={(e) => setPlaytimeHours(e.target.value)}
            placeholder="Ex: 45 (opcional)"
          />

          <label className="modal__label">Nota (0-10)</label>
          <input
            type="number"
            min="0"
            max="10"
            className="modal__input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Opcional"
          />

          <label className="modal__label">Ano</label>
          <input
            type="number"
            className="modal__input"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="Opcional"
          />

          <label className="modal__label">Observações</label>
          <textarea
            className="modal__input modal__textarea"
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            placeholder="Anotações sobre o jogo (opcional)"
            rows={3}
          />

          <div className="modal__actions">
            <button type="button" className="modal__btn modal__btn--cancel" onClick={handleClose}>
              Cancelar
            </button>
            <button
              type="submit"
              className="modal__btn modal__btn--save"
              disabled={!name.trim() || !platform.trim()}
            >
              {isEdit ? 'Salvar alterações' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
