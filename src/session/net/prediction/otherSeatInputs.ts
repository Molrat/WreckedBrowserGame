import type { SnapshotSeat } from '@/session/net/SnapshotSeat';
import type { OtherSeatPrediction } from '@/session/contract/OtherSeatPrediction';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { packPad } from '@/session/net/padPacking';

// The seat inputs a prediction starts from, after the game's choice for other players' seats. Own seats always
// keep the host's input: the replay continues from it, so a held button doesn't become a new press.
export function otherSeatInputs(seats: SnapshotSeat[], ownSeatIds: ReadonlySet<string>, others: OtherSeatPrediction): SnapshotSeat[] {
  if (others === 'repeatInput') return seats;
  return seats.map(seat => (ownSeatIds.has(seat.seatId) ? seat : { ...seat, pad: packPad(createNeutralGamepad(seat.seatId)) }));
}
