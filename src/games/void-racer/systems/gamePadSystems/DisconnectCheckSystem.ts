import type { GameState } from '@/games/void-racer/state/GameState';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { ISystem } from '@/games/void-racer/systems/ISystem';
import { isControllable } from '@/engine/queries/Controllable/isControllable';

export class DisconnectCheckSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, dt: number): void {
    const pads = navigator.getGamepads?.() || [];
    const connectedPads = pads.filter(p => !!p).length;
    const playerCount = state.entities.filter(e => isControllable(e)).length;

    if (state.ui.openMenu !== 'start' && state.ui.openMenu !== 'settingsMenu' && state.ui.openMenu !== 'reconnectControllerMenu' && state.ui.openMenu !== 'intro') {
      if (playerCount > connectedPads) {
        state.ui.previousMenuBeforeDisconnect = state.ui.openMenu;
        state.ui.openMenu = 'reconnectControllerMenu';
      }
    } else if (state.ui.openMenu === 'reconnectControllerMenu') {
      if (playerCount <= connectedPads) {
        state.ui.openMenu = state.ui.previousMenuBeforeDisconnect;
        state.ui.previousMenuBeforeDisconnect = null;
      }
    }
  }
}
