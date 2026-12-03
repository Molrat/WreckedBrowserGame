import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { anyButtonJustPressed } from '@/engine/state/input/gamepadButtons';

// The title screen: any gamepad button or keyboard key moves on to the start menu.
// (Reading the keyboard flag from local input is temporary: the shell takes this screen over in phase 2.)
export class IntroMenuSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== 'intro') return;

    const anyPadPressed = state.seatInputs.some(seat => anyButtonJustPressed(seat.current, seat.previous));
    if (anyPadPressed || state.input.keyPressed) {
      state.ui.openMenu = 'start';
    }
  }
}
