import type { EventBus } from "@/games/void-racer/events/EventBus";
import type { GameState } from "@/games/void-racer/state/GameState";
import type { ISystem } from "@/games/void-racer/systems/ISystem";
import { justPressed } from "@/engine/state/input/gamepadButtons";
import { PlayerFactory } from "@/games/void-racer/state/entities/Factories/PlayerFactory";

const TOGGLE_COUNT = 1;

// The "GET READY" menu shown after everyone readied up: race settings plus △ to start.
export class SettingsMenuSystem implements ISystem {
    private wasActive = false;

    update(state: GameState, _eventBus: EventBus, _dt: number): void {
        if (state.ui.openMenu !== 'settingsMenu') {
            this.wasActive = false;
            return;
        }
        // Ignore the frame the menu opens, so the press that opened it doesn't also act in it.
        if (!this.wasActive) {
            this.wasActive = true;
            return;
        }
        const { gamePads, previousGamepads } = state.input;
        if (gamePads.length !== previousGamepads.length) return;

        const menu = state.ui.settingsMenu;

        for (let i = 0; i < gamePads.length; i++) {
            // A press may have started the race; stop so a second pad can't act on a closed menu.
            if (state.ui.openMenu !== 'settingsMenu') return;
            const pad = gamePads[i];
            const prev = previousGamepads[i];
            if (!prev) continue;

            if (justPressed(pad, prev, 'dpadUp')) menu.selectedIndex = wrap(menu.selectedIndex - 1);
            if (justPressed(pad, prev, 'dpadDown')) menu.selectedIndex = wrap(menu.selectedIndex + 1);
            if (justPressed(pad, prev, 'cross') && menu.selectedIndex === 0) {
                state.settings.carouselEnabled = !state.settings.carouselEnabled;
            }
            if (justPressed(pad, prev, 'triangle')) this.startRace(state);
        }
    }

    private startRace(state: GameState): void {
        for (const pc of state.ui.startMenu.playerConnections) {
            if (pc.status === 'ready' && pc.controllerId) {
                state.entities.push(...PlayerFactory.createWithWheels(pc.controllerId));
            }
        }
        state.ui.openMenu = null;
    }
}

function wrap(index: number): number {
    return ((index % TOGGLE_COUNT) + TOGGLE_COUNT) % TOGGLE_COUNT;
}
