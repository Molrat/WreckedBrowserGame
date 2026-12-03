import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import { drawSeatCard } from '@/session/ui/lobby/drawSeatCard';
import { drawSettingsPanel } from '@/session/ui/lobby/drawSettingsPanel';
import { lobbyFooterText } from '@/session/ui/lobby/lobbyFooterText';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

const GAP = 20;

// The lobby every game shares: player slots, game settings, the game's controls, and what happens next.
export class LobbyScreen implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    if (view.session.phase === 'inGame') return;
    const w = draw.getWidth();
    const h = draw.getHeight();
    draw.clear();
    draw.fillBackground(SESSION_STYLE.background);
    neonText(draw, view.title.toUpperCase(), w / 2, h * 0.08, SESSION_STYLE.accent, 44);
    const subtitle = view.roomCode ? `ONLINE LOBBY · ROOM ${view.roomCode}` : 'LOBBY';
    neonText(draw, subtitle, w / 2, h * 0.08 + 44, SESSION_STYLE.accentAlt, 20);
    this.drawSeats(view, draw, w, h);
    drawSettingsPanel(draw, view, w * 0.27, h * 0.6);
    view.drawControls(draw, w * 0.72, h * 0.74);
    const countdown = view.session.phase === 'countdown';
    neonText(draw, lobbyFooterText(view), w / 2, h - 48, countdown ? SESSION_STYLE.good : SESSION_STYLE.accent, 22);
    draw.drawCenteredText('○ / B on a controller without a player: back to the menu', { x: w / 2, y: h - 18 }, SESSION_STYLE.quiet, SESSION_STYLE.font(13, false));
  }

  private drawSeats(view: SessionView, draw: IScreenRenderAPI, w: number, h: number): void {
    const n = view.maxPlayers;
    const cardW = Math.min(240, (w - GAP * (n + 1)) / n);
    const cardH = Math.min(190, h * 0.3);
    const left = (w - (n * cardW + (n - 1) * GAP)) / 2;
    const top = h * 0.2;
    for (let slot = 0; slot < n; slot++) {
      const seat = view.session.seats.find(s => s.colorIndex === slot);
      const color = view.seatColors[slot] ?? SESSION_STYLE.accent;
      drawSeatCard(draw, seat, color, left + slot * (cardW + GAP), top, cardW, cardH);
    }
  }
}
