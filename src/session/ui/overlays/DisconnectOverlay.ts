import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import type { Seat } from '@/session/state/Seat';
import { drawPanel } from '@/session/ui/drawPanel';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';
import { DISCONNECT_GRACE_SECONDS } from '@/session/host/expireDisconnectedSeats';

// While a player's controller is gone, says how long the seat is kept and how to get going again.
// Locally the match waits, so the whole screen dims. Online the match goes on: only this page's own lost
// seats dim it, and other players' lost connections get a quiet line instead.
export class DisconnectOverlay implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    if (view.session.phase !== 'inGame' || view.session.pausedBySeatId !== null) return;
    const lost = view.session.seats.filter(s => s.status === 'disconnected');
    const isOwn = (seat: Seat) => view.client.role === 'local' || seat.clientId === view.client.clientId;
    const own = lost.filter(isOwn);
    const others = lost.filter(seat => !isOwn(seat));
    if (own.length > 0) this.drawOwnLost(own, draw);
    else if (others.length > 0) this.drawOthersLost(others, draw);
  }

  private drawOwnLost(lost: Seat[], draw: IScreenRenderAPI): void {
    const w = draw.getWidth();
    const h = draw.getHeight();
    drawPanel(draw, 0, 0, w, h, SESSION_STYLE.dim);
    neonText(draw, `${names(lost)}: controller lost`, w / 2, h * 0.4, SESSION_STYLE.warn, 34);
    draw.drawCenteredText('Reconnect it, or press ✕ / A on another controller to take over.', { x: w / 2, y: h * 0.5 }, SESSION_STYLE.text, SESSION_STYLE.font(18, false));
    draw.drawCenteredText(`The seat is kept for ${secondsLeft(lost)} s`, { x: w / 2, y: h * 0.5 + 34 }, SESSION_STYLE.quiet, SESSION_STYLE.font(15, false));
  }

  private drawOthersLost(lost: Seat[], draw: IScreenRenderAPI): void {
    const text = `${names(lost)} lost the connection · seat kept for ${secondsLeft(lost)} s`;
    draw.drawCenteredText(text, { x: draw.getWidth() / 2, y: draw.getHeight() - 44 }, SESSION_STYLE.warn, SESSION_STYLE.font(15, false));
  }
}

function names(seats: Seat[]): string {
  return seats.map(s => s.name).join(', ');
}

function secondsLeft(seats: Seat[]): number {
  return Math.max(0, Math.ceil(DISCONNECT_GRACE_SECONDS - Math.max(...seats.map(s => s.disconnectedSeconds))));
}
