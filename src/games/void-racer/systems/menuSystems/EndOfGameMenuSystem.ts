import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { justPressed } from '@/engine/state/input/gamepadButtons';
import { allConnected } from '@/engine/utils/allConnected';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';

export class EndOfGameMenuSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== 'endOfGame' || state.ui.matchFinished) return;

    const players = state.entities.filter(isPlayer);

    // Toggle ready state when triangle is pressed
    for (const player of players) {
      if (justPressed(player.currentGamepad, player.previousGamepad, 'triangle')) {
        player.readyForNextRound = !player.readyForNextRound;
      }
    }

    const allPlayersReady = allConnected(state, players, p => p.readyForNextRound);

    if (!allPlayersReady) return;

    // The session sees the match is finished and takes everyone back to the lobby.
    state.ui.matchFinished = true;
  }
}
