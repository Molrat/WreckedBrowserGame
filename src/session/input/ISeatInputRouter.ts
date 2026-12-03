import type { EngineState } from '@/engine/core/EngineState';

// Fills state.seatInputs before every simulation step: decides which device feeds which seat.
export interface ISeatInputRouter<S extends EngineState = EngineState> {
  route(state: S): void;
}
