// Colours and fonts of Hex Guard's own screens.
export const HEX_GUARD_STYLE = {
  text: '#ffffff',
  quiet: '#b9b4d0',
  accent: '#00ffff',
  danger: '#ff3366',
  warn: '#ffe600',
  good: '#39ff14',
  dim: 'rgba(5, 3, 12, 0.78)',
  font: (px: number, bold = true) => `${bold ? 'bold ' : ''}${px}px Arial, sans-serif`,
};
