import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import { isPositionable } from '@/engine/queries/Positionable/isPositionable';

// Records the position and orientation of every positioned entity.
export function capturePoses(entities: Identifiable[]): PoseSnapshot {
  const poses: PoseSnapshot = new Map();
  for (const entity of entities) {
    if (!isPositionable(entity)) continue;
    poses.set(entity.id, {
      position: { x: entity.position.x, y: entity.position.y },
      orientation: entity.orientation,
    });
  }
  return poses;
}
