import type { GameState } from '@/games/hex-guard/state/GameState';
import type { SeatInfo } from '@/session/contract/SeatInfo';
import { angleToUnitVector, scale } from '@/engine/math/Vector2';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { SEAT_COLORS } from '@/games/hex-guard/config/seatColors';
import { ShipFactory } from '@/games/hex-guard/state/entities/Factories/ShipFactory';

// A new ship for the seat, at once, near the core and facing away from it. Each seat colour has its own
// spot around the core, so ships never start on top of each other.
export function addShipSeat(state: GameState, seat: SeatInfo): void {
  const color = SEAT_COLORS[seat.colorIndex % SEAT_COLORS.length];
  const angle = Math.PI / 4 + seat.colorIndex * (Math.PI / 2);
  const position = scale(angleToUnitVector(angle), ARENA.shipStartRadius);
  state.entities.push(ShipFactory.create(seat.seatId, seat.name, color, position, angle));
}
