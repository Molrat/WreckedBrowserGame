import type { EngineSimState } from '@/engine/core/EngineSimState';
import { loadIdCounter, saveIdCounter } from '@/engine/utils/id';
import { loadRandomState, saveRandomState } from '@/engine/utils/random';

// Runs code that changes the simulation state with the state's own id counter and random generator.
// Every change to simulation state goes through here: a simulation step, or the session adding a seat.
export function withSimulationContext<S extends EngineSimState, T>(state: S, change: () => T): T {
  loadIdCounter(state.nextEntityId);
  loadRandomState(state.rngState);
  try {
    return change();
  } finally {
    state.nextEntityId = saveIdCounter();
    state.rngState = saveRandomState();
  }
}
