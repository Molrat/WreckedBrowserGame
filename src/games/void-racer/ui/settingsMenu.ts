import type { ListMenu } from "@/engine/ui/menu/ListMenu";
import type { GameState } from "@/games/void-racer/state/GameState";
import type { GameEvent } from "@/games/void-racer/events/eventTypes/GameEvent";
import { PlayerFactory } from "@/games/void-racer/state/entities/Factories/PlayerFactory";

// The "GET READY" menu shown after everyone readied up: race settings plus △ to start.
export const SETTINGS_MENU: ListMenu<GameState, GameEvent> = {
  isOpen: state => state.ui.openMenu === 'settingsMenu',
  cursor: state => state.ui.settingsMenu,
  items: [
    {
      label: state => `CAROUSEL: ${state.settings.carouselEnabled ? 'ON' : 'OFF'}`,
      color: state => state.settings.carouselEnabled ? '#ff69b4' : '#888899',
      onConfirm: state => { state.settings.carouselEnabled = !state.settings.carouselEnabled; },
    },
  ],
  shortcuts: {
    triangle: startRace,
  },
};

function startRace(state: GameState): void {
  for (const pc of state.ui.startMenu.playerConnections) {
    if (pc.status === 'ready' && pc.controllerId) {
      state.entities.push(...PlayerFactory.createWithWheels(pc.controllerId));
    }
  }
  state.ui.openMenu = null;
}
