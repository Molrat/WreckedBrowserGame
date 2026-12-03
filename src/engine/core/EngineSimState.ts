import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { SeatInput } from '@/engine/state/input/SeatInput';

// The part of the state the simulation owns. In online play the host's copy is sent to every client,
// so everything a system needs to step the game must live here, including the RNG and the id counter.
export type EngineSimState = {
  entities: Identifiable[];
  deadEntities: Identifiable[];
  time: { total: number };
  seatInputs: SeatInput[];   // one per player seat, filled by the session before every step
  rngState: number;          // seed of the simulation's random generator (see utils/random.ts)
  nextEntityId: number;      // the id counter (see utils/id.ts)
};
