import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';
import type { SessionView } from '@/session/ui/SessionView';

// One of the session's screens or overlays, drawn on top of the game every frame.
export interface ISessionScreen {
  render(view: SessionView, draw: IScreenRenderAPI): void;
}
