import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { justPressed } from '@/engine/state/input/gamepadButtons';
import { allConnected } from '@/engine/utils/allConnected';

// On the results screen each player presses △/Y; when all connected players have, the match is finished.
export class ResultsAcknowledgeSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.phase !== 'gameOver') return;
    const ships = state.entities.filter(isShip);
    for (const ship of ships) {
      if (justPressed(ship.currentGamepad, ship.previousGamepad, 'triangle')) ship.resultsAcknowledged = true;
    }
    if (allConnected(state, ships, ship => ship.resultsAcknowledged)) state.phase = 'finished';
  }
}
