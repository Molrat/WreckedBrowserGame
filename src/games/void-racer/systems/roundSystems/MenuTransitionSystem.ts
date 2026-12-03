import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';

// Notes when a menu closed this step, which starts a round. Runs after the menu systems.
export class MenuTransitionSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    const isMenuOpen = state.ui.openMenu !== null;
    state.ui.menuJustClosed = state.ui.wasMenuOpen && !isMenuOpen;
    state.ui.wasMenuOpen = isMenuOpen;
  }
}
