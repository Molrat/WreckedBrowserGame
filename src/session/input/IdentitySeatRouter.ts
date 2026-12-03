import type { EngineState } from '@/engine/core/EngineState';
import type { ISeatInputRouter } from '@/session/input/ISeatInputRouter';

// One seat per local gamepad, named after the gamepad. A seat whose gamepad disappears stays,
// marked disconnected, with its last input.
export class IdentitySeatRouter implements ISeatInputRouter {
  route(state: EngineState): void {
    const pads = state.input.gamePads;
    for (const pad of pads) {
      const seat = state.seatInputs.find(s => s.seatId === pad.id);
      if (seat) {
        seat.current = { ...pad };
        seat.connected = true;
      } else {
        state.seatInputs.push({ seatId: pad.id, connected: true, current: { ...pad }, previous: { ...pad } });
      }
    }
    for (const seat of state.seatInputs) {
      if (!pads.some(pad => pad.id === seat.seatId)) seat.connected = false;
    }
  }
}
