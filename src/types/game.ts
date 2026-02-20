export type GameStatus = 'Zerado' | 'Jogando' | 'Pausado' | 'Dropado';

export type GameSource = 'manual' | 'steam';

export interface Game {
  id: string;
  name: string;
  platform: string;
  status: GameStatus;
  note?: number;
  year?: number;
  /** ID externo (ex: Steam appId) */
  external_id?: string;
  /** Horas jogadas (convertido de minutos da API) */
  playtime_forever?: number;
  /** Origem do jogo */
  source?: GameSource;
  /** Conquistas desbloqueadas */
  achievements_earned?: number;
  /** Total de conquistas do jogo */
  achievements_total?: number;
  /** Observações livres */
  observations?: string;
}
