import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import { NeonTextDrawer } from '@/engine/deviceOutput/graphics/common/NeonTextDrawer';
import { HEX_GUARD_STYLE } from '@/games/hex-guard/deviceOutput/graphics/common/hexGuardStyle';

const LINES = [
  'Left stick  ·  move',
  'Right stick  ·  aim and fire',
  'R2 / RT  ·  fire ahead',
  '△ / Y  ·  continue after game over',
];
const LINE_HEIGHT = 30;

// Hex Guard's controls as a short list of centred lines around (x, y), for the lobby and pause menu.
export class ControlsListDrawer {
  static draw(draw: IScreenRenderAPI, x: number, y: number): void {
    const top = y - (LINES.length * LINE_HEIGHT) / 2;
    NeonTextDrawer.drawNeonText(draw, 'CONTROLS', x, top - 8, HEX_GUARD_STYLE.text, HEX_GUARD_STYLE.accent,
      HEX_GUARD_STYLE.font(22), 9, 6, 3);
    LINES.forEach((line, i) => {
      draw.drawCenteredText(line, { x, y: top + LINE_HEIGHT * (i + 1) }, HEX_GUARD_STYLE.quiet, HEX_GUARD_STYLE.font(18, false));
    });
  }
}
