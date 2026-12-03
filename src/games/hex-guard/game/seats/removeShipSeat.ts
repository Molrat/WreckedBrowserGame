import type { GameState } from '@/games/hex-guard/state/GameState';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';

// The player's ship leaves the arena. Its bullets still in flight hit, but credit nobody.
export function removeShipSeat(state: GameState, seatId: string): void {
  const ship = state.entities.filter(isShip).find(s => s.seatId === seatId);
  if (!ship) return;
  state.entities = state.entities.filter(e => e.id !== ship.id);
}
