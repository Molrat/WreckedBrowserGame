import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { Seat } from '@/session/state/Seat';
import { drawPanel } from '@/session/ui/drawPanel';
import { neonText } from '@/session/ui/neonText';
import { seatStatusText } from '@/session/ui/seatStatusText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// One player slot in the lobby: empty with a join hint, or the seat with its status.
export function drawSeatCard(
  draw: IScreenRenderAPI, seat: Seat | undefined, color: string, x: number, y: number, w: number, h: number,
): void {
  const cx = x + w / 2;
  if (!seat) {
    drawPanel(draw, x, y, w, h, SESSION_STYLE.panel, SESSION_STYLE.emptySlot);
    draw.drawCenteredText('Press ✕ / A', { x: cx, y: y + h / 2 - 12 }, SESSION_STYLE.quiet, SESSION_STYLE.font(16));
    draw.drawCenteredText('to join', { x: cx, y: y + h / 2 + 12 }, SESSION_STYLE.quiet, SESSION_STYLE.font(16));
    return;
  }
  const ready = seat.status === 'ready';
  drawPanel(draw, x, y, w, h, ready ? color : SESSION_STYLE.panel, color, 3);
  if (ready) {
    draw.drawCenteredText(seat.name, { x: cx, y: y + h * 0.38 }, '#111111', SESSION_STYLE.font(34));
    draw.drawCenteredText('READY', { x: cx, y: y + h * 0.68 }, '#111111', SESSION_STYLE.font(18));
  } else {
    neonText(draw, seat.name, cx, y + h * 0.38, color, 34);
    draw.drawCenteredText(seatStatusText(seat), { x: cx, y: y + h * 0.68 }, SESSION_STYLE.text, SESSION_STYLE.font(13));
  }
}
