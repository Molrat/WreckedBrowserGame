import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import { isPositionable } from '@/engine/queries/Positionable/isPositionable';
import { capturePoses } from '@/engine/deviceOutput/graphics/interpolation/capturePoses';
import { lerpAngle } from '@/engine/math/lerpAngle';

// Beyond this jump in one step an entity teleported (a new round): draw it where it is now.
const TELEPORT_METERS = 10;

// Moves every entity that has a previous pose to alpha (0..1) of the way from there to where it is now.
// Returns a function that puts every entity back exactly where the simulation left it.
export function applyInterpolatedPoses(entities: Identifiable[], previous: PoseSnapshot, alpha: number): () => void {
  if (previous.size === 0 || alpha >= 1) return () => {};
  const current = capturePoses(entities);
  for (const entity of entities) {
    if (!isPositionable(entity)) continue;
    const from = previous.get(entity.id);
    if (!from) continue;
    const dx = entity.position.x - from.position.x;
    const dy = entity.position.y - from.position.y;
    if (dx * dx + dy * dy > TELEPORT_METERS * TELEPORT_METERS) continue;
    entity.position.x = from.position.x + dx * alpha;
    entity.position.y = from.position.y + dy * alpha;
    entity.orientation = lerpAngle(from.orientation, entity.orientation, alpha);
  }
  return () => {
    for (const entity of entities) {
      const pose = current.get(entity.id);
      if (!pose || !isPositionable(entity)) continue;
      entity.position.x = pose.position.x;
      entity.position.y = pose.position.y;
      entity.orientation = pose.orientation;
    }
  };
}
