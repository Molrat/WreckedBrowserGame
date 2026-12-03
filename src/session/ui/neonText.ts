import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import { NeonTextDrawer } from '@/engine/deviceOutput/graphics/common/NeonTextDrawer';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// Centred white text with a glow in the given colour.
export function neonText(draw: IScreenRenderAPI, text: string, x: number, y: number, glow: string, px: number): void {
  const blur = Math.max(2, px / 4);
  NeonTextDrawer.drawNeonText(draw, text, x, y, SESSION_STYLE.text, glow, SESSION_STYLE.font(px), blur * 1.6, blur, blur / 2);
}
