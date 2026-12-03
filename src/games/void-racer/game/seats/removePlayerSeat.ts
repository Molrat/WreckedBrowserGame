import type { GameState } from '@/games/void-racer/state/GameState';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';
import { isMountable } from '@/engine/queries/Mountable/isMountable';

// A player leaves. Mid-round their car is destroyed like any other, so placements and the round end
// work as usual, and it isn't revived; between rounds the car simply goes.
export function removePlayerSeat(state: GameState, seatId: string): void {
  const player = [...state.entities, ...state.deadEntities].filter(isPlayer).find(p => p.seatId === seatId);
  if (!player) return;
  if (state.ui.openMenu === null) {
    player.health = 0;
    state.ui.removedSeatIds.push(seatId);
    return;
  }
  removeWithMountables(state.entities, player.id);
  removeWithMountables(state.deadEntities, player.id);
}

function removeWithMountables(list: Identifiable[], playerId: string): void {
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    if (e.id === playerId || (isMountable(e) && e.mountedOnId === playerId)) list.splice(i, 1);
  }
}
