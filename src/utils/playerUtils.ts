// Player color palette - vibrant colors for different players
const PLAYER_COLORS = [
  '#8B5CF6', // Purple
  '#06B6D4', // Cyan
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#10B981', // Emerald
  '#EC4899', // Pink
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#A855F7', // Violet
];

export const getPlayerColor = (playerId: string): string => {
  // Generate consistent color based on player ID
  const hash = playerId.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  return PLAYER_COLORS[Math.abs(hash) % PLAYER_COLORS.length];
};

export const generatePlayerId = (): string => {
  return `player_${Math.random().toString(36).substring(2, 15)}`;
};

export const getStoredPlayerId = (): string => {
  let playerId = localStorage.getItem('playerId');
  if (!playerId) {
    playerId = generatePlayerId();
    localStorage.setItem('playerId', playerId);
  }
  return playerId;
};
