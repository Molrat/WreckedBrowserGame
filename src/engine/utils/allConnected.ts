import type { EngineSimState } from '@/engine/core/EngineSimState';

// For "everyone pressed ready" checks: true when at least one of the entities' seats is connected and every
// connected one passes the test. A player whose controller or connection is gone doesn't hold the others up.
export function allConnected<T extends { seatId: string }>(state: EngineSimState, entities: T[], test: (entity: T) => boolean): boolean {
  const connected = entities.filter(e => state.seatInputs.find(s => s.seatId === e.seatId)?.connected ?? true);
  return connected.length > 0 && connected.every(test);
}
