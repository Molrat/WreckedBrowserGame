import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// During a match: who is spectating until they can play, and a hint that free controllers can join.
export class JoinAndWaitOverlay implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    const { session } = view;
    if (session.phase !== 'inGame' || session.pausedBySeatId !== null) return;
    const w = draw.getWidth();
    const waiting = session.seats.filter(s => s.status === 'waiting');
    const when = view.joinPolicy === 'nextMatch' ? 'the next match' : 'the next round';
    waiting.forEach((seat, i) => {
      const color = view.seatColors[seat.colorIndex] ?? SESSION_STYLE.accent;
      neonText(draw, `${seat.name} is watching · joins ${when}`, w / 2, 28 + i * 30, color, 18);
    });
    const roomLeft = session.seats.length < view.maxPlayers;
    if (roomLeft && view.freeLocalDevices > 0) {
      draw.drawCenteredText('Press ✕ / A on a free controller to join', { x: w / 2, y: draw.getHeight() - 20 }, SESSION_STYLE.quiet, SESSION_STYLE.font(14, false));
    }
  }
}
