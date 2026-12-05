import type { EngineState } from '@/engine/core/EngineState';
import type { SnapshotSeat } from '@/session/net/SnapshotSeat';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { unpackPad } from '@/session/net/padPacking';

// Gives a predicted copy every seat's input as the host last used it. Steps that follow keep using it
// (own seats get this client's input on top, step by step), so other players keep driving as they were.
export function loadSnapshotSeats(state: EngineState, seats: SnapshotSeat[]): void {
  state.seatInputs = seats.map(({ seatId, pad, connected }) => {
    const current = unpackPad(seatId, pad) ?? createNeutralGamepad(seatId);
    // The host's last step already made this input "previous": held buttons are not new presses.
    return { seatId, connected, current, previous: { ...current } };
  });
}
