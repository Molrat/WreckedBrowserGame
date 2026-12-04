import type { EngineState } from '@/engine/core/EngineState';
import type { SeatPad } from '@/session/net/SeatPad';

// Feeds a predicted copy of the game this client's input for one step, as SessionSeatRouter does on the host.
export function setSeatPads(state: EngineState, pads: SeatPad[]): void {
  for (const { seatId, pad } of pads) {
    const input = state.seatInputs.find(s => s.seatId === seatId);
    if (input) input.current = { ...pad };
    else state.seatInputs.push({ seatId, connected: true, current: { ...pad }, previous: { ...pad } });
  }
}
