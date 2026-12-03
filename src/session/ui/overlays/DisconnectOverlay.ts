import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import { drawPanel } from '@/session/ui/drawPanel';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';
import { DISCONNECT_GRACE_SECONDS } from '@/session/host/expireDisconnectedSeats';

// While a player's controller is gone the match waits, and says how to get going again.
export class DisconnectOverlay implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    if (view.session.phase !== 'inGame') return;
    const lost = view.session.seats.filter(s => s.status === 'disconnected');
    if (lost.length === 0 || view.session.pausedBySeatId !== null) return;
    const w = draw.getWidth();
    const h = draw.getHeight();
    drawPanel(draw, 0, 0, w, h, SESSION_STYLE.dim);
    const names = lost.map(s => s.name).join(', ');
    neonText(draw, `${names}: controller lost`, w / 2, h * 0.4, SESSION_STYLE.warn, 34);
    draw.drawCenteredText('Reconnect it, or press ✕ / A on another controller to take over.', { x: w / 2, y: h * 0.5 }, SESSION_STYLE.text, SESSION_STYLE.font(18, false));
    const secondsLeft = Math.ceil(DISCONNECT_GRACE_SECONDS - Math.max(...lost.map(s => s.disconnectedSeconds)));
    draw.drawCenteredText(`The seat is kept for ${Math.max(0, secondsLeft)} s`, { x: w / 2, y: h * 0.5 + 34 }, SESSION_STYLE.quiet, SESSION_STYLE.font(15, false));
  }
}
