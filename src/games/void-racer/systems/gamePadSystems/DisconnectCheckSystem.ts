import type { GameState } from '@/games/void-racer/state/GameState';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import type { MenuType } from '@/games/void-racer/state/ui/UIState';
import { ISystem } from '@/games/void-racer/systems/ISystem';
import { isControllable } from '@/engine/queries/Controllable/isControllable';

type MenuWithPlayers = 'pause' | 'inbetweenLevels' | 'endOfGame' | null;

// True in the menus where players exist, so a missing controller matters.
function hasPlayers(menu: MenuType): menu is MenuWithPlayers {
  return menu !== 'start' && menu !== 'settingsMenu' && menu !== 'reconnectControllerMenu' && menu !== 'intro';
}

// Opens the reconnect menu while any player's seat has lost its controller, and returns when all are back.
export class DisconnectCheckSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    const anySeatLost = state.entities
      .filter(isControllable)
      .some(player => !state.seatInputs.some(seat => seat.seatId === player.seatId && seat.connected));

    const menu = state.ui.openMenu;
    if (hasPlayers(menu)) {
      if (anySeatLost) {
        state.ui.previousMenuBeforeDisconnect = menu;
        state.ui.openMenu = 'reconnectControllerMenu';
      }
    } else if (menu === 'reconnectControllerMenu' && !anySeatLost) {
      state.ui.openMenu = state.ui.previousMenuBeforeDisconnect;
      state.ui.previousMenuBeforeDisconnect = null;
    }
  }
}
