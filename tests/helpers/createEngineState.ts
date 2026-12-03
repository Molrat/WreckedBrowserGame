import type { EngineState } from '@/engine/core/EngineState';

// The smallest valid engine state, for tests.
export function createEngineState(seed = 42): EngineState {
  return {
    entities: [],
    deadEntities: [],
    time: { total: 0 },
    seatInputs: [],
    rngState: seed,
    nextEntityId: 0,
    input: { gamePads: [], keyPressed: false },
    camera: { position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, width: 10, height: 5, widthVelocity: 0, heightVelocity: 0 },
    aspectRatio: 1,
  };
}
