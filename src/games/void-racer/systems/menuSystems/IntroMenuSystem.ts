import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { anyButtonJustPressed } from '@/engine/state/input/gamepadButtons';

export class IntroMenuSystem implements ISystem {
  private anyKeyPressed = false;
  private anyMousePressed = false;

  constructor() {
    // Listen for keyboard events
    window.addEventListener('keydown', () => {
      this.anyKeyPressed = true;
    });

    // Listen for mouse events
    window.addEventListener('mousedown', () => {
      this.anyMousePressed = true;
    });
  }

  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== 'intro') return;

    let isButtonPressed = false;

    // Check if any gamepad button was pressed
    for (let i = 0; i < state.input.gamePads.length; i++) {
      const current = state.input.gamePads[i];
      const previous = state.input.previousGamepads[i];
      
      if (anyButtonJustPressed(current, previous)) {
        isButtonPressed = true;
        break;
      }
    }

    // Check if any keyboard key was pressed
    if (this.anyKeyPressed) {
      isButtonPressed = true;
    }

    if (isButtonPressed) {
      state.ui.openMenu = 'start';
      this.anyKeyPressed = false;
      this.anyMousePressed = false;
    }
  }
}
