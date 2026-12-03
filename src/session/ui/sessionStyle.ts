// The look shared by every session screen, so lobby and overlays match across games.
export const SESSION_STYLE = {
  background: '#0a0a14',
  dim: 'rgba(5, 3, 12, 0.72)',
  panel: 'rgba(16, 10, 34, 0.94)',
  emptySlot: '#3a3550',
  text: '#ffffff',
  quiet: '#b9b4d0',
  accent: '#00ffff',
  accentAlt: '#ff00ff',
  good: '#39ff14',
  warn: '#ffe600',
  font: (px: number, bold = true) => `${bold ? 'bold ' : ''}${px}px Arial, sans-serif`,
};
