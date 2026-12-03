import type { GameState } from '@/games/void-racer/state/GameState';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';
import { isMountable } from '@/engine/queries/Mountable/isMountable';

// Brings the players who died this round (and their wheels) back for the next one, except players
// who left the match.
export function reviveDeadEntities(state: GameState): void {
  const leftIds = new Set(state.deadEntities.filter(isPlayer).filter(p => state.ui.removedSeatIds.includes(p.seatId)).map(p => p.id));
  const stays = state.deadEntities.filter(e => !leftIds.has(e.id) && !(isMountable(e) && e.mountedOnId !== null && leftIds.has(e.mountedOnId)));
  state.entities.push(...stays);
  state.deadEntities.length = 0;
  state.ui.removedSeatIds = [];
}
