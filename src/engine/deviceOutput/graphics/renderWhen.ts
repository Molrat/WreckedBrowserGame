import type { EngineState } from '@/engine/core/EngineState';
import type { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import type { IRenderer } from '@/engine/deviceOutput/graphics/IRenderer';

// Wraps a world renderer so it only draws while the condition holds.
export function renderWhen<S extends EngineState>(
  condition: (state: S) => boolean,
  renderer: IRenderer<S>,
): IRenderer<S> {
  return {
    render(state: S, draw: ICameraRenderAPI): void {
      if (condition(state)) renderer.render(state, draw);
    },
  };
}
