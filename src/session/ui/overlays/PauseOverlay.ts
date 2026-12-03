import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import { drawPanel } from '@/session/ui/drawPanel';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';
import { PAUSE_MENU_ITEMS } from '@/session/client/pauseMenuItems';

// The pause menu. The player who paused drives it; everyone sees it.
export class PauseOverlay implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    const pausedBy = view.session.seats.find(s => s.seatId === view.session.pausedBySeatId);
    if (view.session.phase !== 'inGame' || !pausedBy) return;
    const w = draw.getWidth();
    const h = draw.getHeight();
    drawPanel(draw, 0, 0, w, h, SESSION_STYLE.dim);
    const color = view.seatColors[pausedBy.colorIndex] ?? SESSION_STYLE.accent;
    neonText(draw, 'PAUSED', w / 2, h * 0.2, SESSION_STYLE.accent, 48);
    draw.drawCenteredText(`by ${pausedBy.name}`, { x: w / 2, y: h * 0.2 + 44 }, color, SESSION_STYLE.font(18));
    const menu = view.client.pauseMenu;
    if (menu?.showingControls) {
      view.drawControls(draw, w / 2, h * 0.58);
      draw.drawCenteredText('○ / B  back', { x: w / 2, y: h - 40 }, SESSION_STYLE.quiet, SESSION_STYLE.font(16));
      return;
    }
    PAUSE_MENU_ITEMS.forEach((item, i) => {
      const y = h * 0.38 + i * 48;
      if (menu?.selectedIndex === i) neonText(draw, `▶ ${item} ◀`, w / 2, y, color, 26);
      else draw.drawCenteredText(item, { x: w / 2, y }, SESSION_STYLE.quiet, SESSION_STYLE.font(22));
    });
    draw.drawCenteredText('✕ / A  choose     ○ / B  resume', { x: w / 2, y: h - 40 }, SESSION_STYLE.quiet, SESSION_STYLE.font(16));
  }
}
