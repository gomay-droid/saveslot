/** Avatares temáticos de jogos para o usuário escolher */

export interface GameAvatar {
  id: string;
  emoji: string;
  label: string;
}

export const GAME_AVATARS: GameAvatar[] = [
  { id: 'controller', emoji: '🎮', label: 'Controle' },
  { id: 'joystick', emoji: '🕹️', label: 'Joystick' },
  { id: 'alien', emoji: '👾', label: 'Alien' },
  { id: 'dragon', emoji: '🐉', label: 'Dragão' },
  { id: 'sword', emoji: '⚔️', label: 'Espada' },
  { id: 'trophy', emoji: '🏆', label: 'Troféu' },
  { id: 'target', emoji: '🎯', label: 'Alvo' },
  { id: 'star', emoji: '🌟', label: 'Estrela' },
  { id: 'fire', emoji: '🔥', label: 'Fogo' },
  { id: 'shield', emoji: '🛡️', label: 'Escudo' },
  { id: 'keyboard', emoji: '⌨️', label: 'Teclado' },
  { id: 'dice', emoji: '🎲', label: 'Dado' },
  { id: 'robot', emoji: '🤖', label: 'Robô' },
  { id: 'wizard', emoji: '🧙', label: 'Mago' },
  { id: 'ninja', emoji: '🥷', label: 'Ninja' },
];

export function getAvatarById(id: string): GameAvatar | undefined {
  return GAME_AVATARS.find((a) => a.id === id);
}
