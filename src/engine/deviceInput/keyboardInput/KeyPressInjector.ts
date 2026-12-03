import type { IInputInjector } from '@/engine/deviceInput/IInputInjector';
import type { EngineState } from '@/engine/core/EngineState';

// Sets state.input.keyPressed when any keyboard key went down since the previous frame.
export class KeyPressInjector implements IInputInjector {
  private pressed = false;

  constructor() {
    window.addEventListener('keydown', () => { this.pressed = true; });
  }

  injectInputIntoState(state: EngineState): void {
    state.input.keyPressed = this.pressed;
    this.pressed = false;
  }
}
