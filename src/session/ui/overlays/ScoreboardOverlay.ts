import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import type { SessionView } from '@/session/ui/SessionView';
import { drawPanel } from '@/session/ui/drawPanel';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// The scores of everyone in the match, while a player holds Select.
export class ScoreboardOverlay implements ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void {
    if (!view.client.scoreboardVisible || view.session.phase !== 'inGame') return;
    const lines = [...view.scores()].sort((a, b) => b.score - a.score);
    const w = draw.getWidth();
    const h = draw.getHeight();
    const panelW = Math.min(520, w * 0.8);
    const panelH = 110 + lines.length * 44;
    const x = (w - panelW) / 2;
    const y = (h - panelH) / 2;
    drawPanel(draw, x, y, panelW, panelH, SESSION_STYLE.panel, SESSION_STYLE.accent);
    neonText(draw, 'SCORES', w / 2, y + 40, SESSION_STYLE.accent, 30);
    lines.forEach((line, i) => {
      const rowY = y + 96 + i * 44;
      draw.drawText(`${i + 1}.  ${line.name}`, { x: x + 40, y: rowY }, line.color, SESSION_STYLE.font(24));
      draw.drawText(String(line.score), { x: x + panelW - 80, y: rowY }, SESSION_STYLE.text, SESSION_STYLE.font(24));
    });
  }
}
