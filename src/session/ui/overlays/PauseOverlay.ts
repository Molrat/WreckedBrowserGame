import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import { drawPanel } from '@/session/ui/drawPanel';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';
import { pauseMenuItems } from '@/session/client/pauseMenuItems';

// The pause menu. Locally the player who paused drives it and everyone sees it; online it is
// personal and the game keeps running behind it.
export class PauseOverlay implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    const pausedBySeatId = view.session.pausedBySeatId ?? view.client.pauseMenu?.seatId;
    const pausedBy = view.session.seats.find(s => s.seatId === pausedBySeatId);
    if (view.session.phase !== 'inGame' || !pausedBy) return;
    const w = draw.getWidth();
    const h = draw.getHeight();
    drawPanel(draw, 0, 0, w, h, SESSION_STYLE.dim);
    const color = view.seatColors[pausedBy.colorIndex] ?? SESSION_STYLE.accent;
    const everyone = view.client.role === 'local';
    neonText(draw, everyone ? 'PAUSED' : 'MENU', w / 2, h * 0.2, SESSION_STYLE.accent, 48);
    draw.drawCenteredText(everyone ? `by ${pausedBy.name}` : `${pausedBy.name} · the game keeps running`, { x: w / 2, y: h * 0.2 + 44 }, color, SESSION_STYLE.font(18));
    const menu = view.client.pauseMenu;
    if (menu?.showingControls) {
      view.drawControls(draw, w / 2, h * 0.58);
      draw.drawCenteredText('○ / B  back', { x: w / 2, y: h - 40 }, SESSION_STYLE.quiet, SESSION_STYLE.font(16));
      return;
    }
    pauseMenuItems(view.client.role).forEach((item, i) => {
      const y = h * 0.38 + i * 48;
      if (menu?.selectedIndex === i) neonText(draw, `▶ ${item} ◀`, w / 2, y, color, 26);
      else draw.drawCenteredText(item, { x: w / 2, y }, SESSION_STYLE.quiet, SESSION_STYLE.font(22));
    });
    draw.drawCenteredText('✕ / A  choose     ○ / B  resume', { x: w / 2, y: h - 40 }, SESSION_STYLE.quiet, SESSION_STYLE.font(16));
  }
}
