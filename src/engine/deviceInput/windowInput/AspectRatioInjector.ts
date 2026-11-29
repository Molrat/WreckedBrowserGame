import { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import type { EngineState } from '@/engine/core/EngineState';

export class AspectRatioInjector implements IInputInjector {
  injectInputIntoState(state: EngineState): void {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    state.aspectRatio = w / h;
  }
}
