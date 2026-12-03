import type { EngineSimState } from '@/engine/core/EngineSimState';
import type { EngineLocalState } from '@/engine/core/EngineLocalState';

// The part of the game state the engine knows about. Games extend this with their own fields.
export type EngineState = EngineSimState & EngineLocalState;
