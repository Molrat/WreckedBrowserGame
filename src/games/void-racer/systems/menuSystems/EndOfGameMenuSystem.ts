import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { justPressed } from '@/engine/state/input/gamepadButtons';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';
import { StateInitializer } from '@/games/void-racer/state/StateInitializer';

export class EndOfGameMenuSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== 'endOfGame') return;

    const players = state.entities.filter(isPlayer);

    // Toggle ready state when triangle is pressed
    for (const player of players) {
      if (justPressed(player.currentGamepad, player.previousGamepad, 'triangle')) {
        player.readyForNextRound = !player.readyForNextRound;
      }
    }

    const allPlayersReady = players.length > 0 && players.every(p => p.readyForNextRound);

    if (!allPlayersReady) return;

    const freshState = StateInitializer.createInitialGameState();
    
    state.entities.length = 0;
    Object.assign(state.ui, freshState.ui);
    Object.assign(state.settings, freshState.settings);
    state.time.total = 0;
    Object.assign(state.camera, freshState.camera);
  }
}
