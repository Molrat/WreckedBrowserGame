import type { EngineState } from '@/engine/core/EngineState';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';

// For one presented frame: puts the predicted versions of this client's own entities in the host's state,
// without interpolation (they are already current). Returns the poses to interpolate the rest with, and a
// function that puts the host's entities back before the next snapshot is applied.
export function showPredictedEntities(state: EngineState, predicted: Map<string, Identifiable>, poses: PoseSnapshot) {
  if (predicted.size === 0) return { poses, restore: () => {} };
  const original = state.entities;
  state.entities = original.map(entity => predicted.get(entity.id) ?? entity);
  const otherPoses: PoseSnapshot = new Map([...poses].filter(([id]) => !predicted.has(id)));
  return { poses: otherPoses, restore: () => { state.entities = original; } };
}
