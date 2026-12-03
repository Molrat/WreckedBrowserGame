import type { GameState } from '@/games/void-racer/state/GameState';
import type { SeatInfo } from '@/session/contract/SeatInfo';
import { PlayerFactory } from '@/games/void-racer/state/entities/Factories/PlayerFactory';

// A new car for the seat. The next round start puts it on the first platform with everyone else.
export function addPlayerSeat(state: GameState, seat: SeatInfo): void {
  state.entities.push(...PlayerFactory.createWithWheels(seat.seatId, seat.colorIndex));
}
