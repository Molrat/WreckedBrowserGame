import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { SessionView } from '@/session/ui/SessionView';
import { neonText } from '@/session/ui/neonText';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// The game settings, with the selected one marked. Left/right on the d-pad changes it.
export function drawSettingsPanel(draw: IScreenRenderAPI, view: SessionView, x: number, y: number): void {
  if (view.settings.length === 0) return;
  neonText(draw, 'SETTINGS', x, y, SESSION_STYLE.accentAlt, 22);
  view.settings.forEach((setting, i) => {
    const value = setting.options.find(o => o.value === view.session.settings[setting.key]);
    const selected = i === view.client.lobbyCursor % view.settings.length;
    const color = selected ? SESSION_STYLE.accent : SESSION_STYLE.quiet;
    const line = `${selected ? '▶ ' : ''}${setting.label}:  ◀ ${value?.label ?? '?'} ▶`;
    draw.drawCenteredText(line, { x, y: y + 44 + i * 34 }, color, SESSION_STYLE.font(18, selected));
  });
  draw.drawCenteredText('D-pad: ▲▼ choose, ◀▶ change', { x, y: y + 56 + view.settings.length * 34 }, SESSION_STYLE.quiet, SESSION_STYLE.font(13, false));
}
