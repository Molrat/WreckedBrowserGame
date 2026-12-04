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
  const patches = new Map(snapshot.patches.map(p => [p.id, p]));
  const kept = state.entities.filter(e => !removed.has(e.id)).map(entity => {
    const patch = patches.get(entity.id);
    if (!patch) return entity;
    const patched: Record<string, unknown> = { ...entity, ...patch.set };
    for (const key of patch.unset ?? []) delete patched[key];
    return patched as typeof entity;
  });
  state.entities = [...kept, ...snapshot.entities];
}
