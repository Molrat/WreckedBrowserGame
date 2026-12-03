import type { IScreenRenderer } from '@/engine/deviceOutput/graphics/IScreenRenderer';
import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { GameState } from '@/games/hex-guard/state/GameState';
import type { IShip } from '@/games/hex-guard/queries/Ship/IShip';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { NeonTextDrawer } from '@/engine/deviceOutput/graphics/common/NeonTextDrawer';
import { screenRect } from '@/games/hex-guard/deviceOutput/graphics/common/screenRect';
import { HEX_GUARD_STYLE as STYLE } from '@/games/hex-guard/deviceOutput/graphics/common/hexGuardStyle';

const ROW_HEIGHT = 48;

// After the core falls: waves survived, each player's kills, and who has pressed △/Y.
export class ResultsRenderer implements IScreenRenderer<GameState> {
  render(state: GameState, draw: IScreenRenderAPI): void {
    if (state.phase !== 'gameOver' && state.phase !== 'finished') return;
    const w = draw.getWidth();
    const h = draw.getHeight();
    draw.drawPolygon(screenRect(0, 0, w, h, STYLE.dim, null, null));
    NeonTextDrawer.drawNeonText(draw, 'CORE DESTROYED', w / 2, h * 0.16, STYLE.text, STYLE.danger, STYLE.font(56), 18, 11, 5);
    const survived = `WAVES SURVIVED  ${state.waves.wavesSurvived}`;
    NeonTextDrawer.drawNeonText(draw, survived, w / 2, h * 0.16 + 64, STYLE.text, STYLE.accent, STYLE.font(28), 12, 7, 3);
    const ships = [...state.entities.filter(isShip)].sort((a, b) => b.kills - a.kills);
    const top = h * 0.4;
    draw.drawCenteredText('PLAYER', { x: w * 0.3, y: top - ROW_HEIGHT }, STYLE.quiet, STYLE.font(15));
    draw.drawCenteredText('KILLS', { x: w * 0.55, y: top - ROW_HEIGHT }, STYLE.quiet, STYLE.font(15));
    ships.forEach((ship, i) => this.drawRow(draw, ship, w, top + i * ROW_HEIGHT));
    draw.drawCenteredText('Everyone presses △ / Y to return to the lobby', { x: w / 2, y: h - 48 }, STYLE.quiet, STYLE.font(18, false));
  }

  private drawRow(draw: IScreenRenderAPI, ship: IShip, w: number, y: number): void {
    const color = ship.borderColor ?? STYLE.text;
    NeonTextDrawer.drawNeonText(draw, ship.name ?? ship.seatId, w * 0.3, y, STYLE.text, color, STYLE.font(28), 12, 7, 3);
    draw.drawCenteredText(String(ship.kills), { x: w * 0.55, y }, STYLE.text, STYLE.font(28));
    const ready = ship.resultsAcknowledged;
    draw.drawCenteredText(ready ? '✓ DONE' : 'press △ / Y', { x: w * 0.75, y }, ready ? STYLE.good : STYLE.quiet, STYLE.font(20));
  }
}
