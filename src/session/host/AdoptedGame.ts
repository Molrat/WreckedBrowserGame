import type { EngineState } from '@/engine/core/EngineState';
import type { SessionState } from '@/session/state/SessionState';

// A session and game a new host takes over, from its copy of the previous host's (host migration).
export type AdoptedGame<S extends EngineState> = {
  session: SessionState;
  state: S;
};
