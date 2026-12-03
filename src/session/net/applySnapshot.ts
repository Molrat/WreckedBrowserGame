import type { EngineState } from '@/engine/core/EngineState';
import type { StateSnapshot } from '@/session/net/StateSnapshot';

// Brings a client's copy of the game state up to the host's. Local fields (camera, input) stay.
export function applySnapshot(state: EngineState, snapshot: StateSnapshot): void {
  Object.assign(state, snapshot.fields);
  if (snapshot.keyframe) {
    state.entities = snapshot.entities;
    return;
  }
  const removed = new Set(snapshot.removed);
  const changed = new Map(snapshot.entities.map(e => [e.id, e]));
  const kept = state.entities.filter(e => !removed.has(e.id)).map(e => changed.get(e.id) ?? e);
  const known = new Set(kept.map(e => e.id));
  state.entities = [...kept, ...snapshot.entities.filter(e => !known.has(e.id))];
}
