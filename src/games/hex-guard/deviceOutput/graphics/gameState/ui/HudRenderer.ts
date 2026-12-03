import type { IScreenRenderer } from '@/engine/deviceOutput/graphics/IScreenRenderer';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { GameState } from '@/games/hex-guard/state/GameState';
import type { ICore } from '@/games/hex-guard/queries/Core/ICore';
import { isCore } from '@/games/hex-guard/queries/Core/isCore';
import { NeonTextDrawer } from '@/engine/deviceOutput/graphics/common/NeonTextDrawer';
import { screenRect } from '@/games/hex-guard/deviceOutput/graphics/common/screenRect';
import { HEX_GUARD_STYLE as STYLE } from '@/games/hex-guard/deviceOutput/graphics/common/hexGuardStyle';

// During a match: the wave number, the core's health bar, and the pause between waves.
export class HudRenderer implements IScreenRenderer<GameState> {
  render(state: GameState, draw: IScreenRenderAPI): void {
    if (state.phase !== 'playing') return;
    const w = draw.getWidth();
    const waves = state.waves;
    NeonTextDrawer.drawNeonText(draw, `WAVE ${waves.wave}`, w / 2, 34, STYLE.text, STYLE.accent, STYLE.font(28), 12, 7, 3);
    const core = state.entities.find(isCore);
    if (core) this.drawCoreBar(draw, core, w);
    if (waves.nextWaveIn !== null) {
      const text = `WAVE ${waves.wave} CLEARED  ·  NEXT IN ${Math.ceil(waves.nextWaveIn)}`;
      NeonTextDrawer.drawNeonText(draw, text, w / 2, draw.getHeight() * 0.28, STYLE.text, STYLE.good, STYLE.font(26), 12, 7, 3);
    }
  }

  private drawCoreBar(draw: IScreenRenderAPI, core: ICore, w: number): void {
    const barW = Math.min(360, w * 0.5);
    const barH = 14;
    const x = (w - barW) / 2;
    const y = 58;
    const fraction = Math.max(0, core.health / core.maxHealth);
    const color = fraction > 0.5 ? STYLE.accent : fraction > 0.25 ? STYLE.warn : STYLE.danger;
    draw.drawPolygon(screenRect(x, y, barW, barH, 'rgba(255, 255, 255, 0.08)', color, 2));
    if (fraction > 0) draw.drawPolygon(screenRect(x, y, barW * fraction, barH, color, null, null));
    draw.drawCenteredText(`CORE  ${core.health} / ${core.maxHealth}`, { x: w / 2, y: y + barH + 16 }, STYLE.quiet, STYLE.font(14));
  }
}
