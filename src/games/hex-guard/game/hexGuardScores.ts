import type { GameState } from '@/games/hex-guard/state/GameState';
import type { ScoreLine } from '@/session/contract/ScoreLine';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';

// One line per ship: its kills.
export function hexGuardScores(state: GameState): ScoreLine[] {
  return state.entities.filter(isShip).map(ship => ({
    seatId: ship.seatId,
    name: ship.name ?? ship.seatId,
    color: ship.borderColor ?? '#ffffff',
    score: ship.kills,
  }));
}
