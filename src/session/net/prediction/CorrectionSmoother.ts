import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Positionable } from '@/engine/state/components/Positionable';
import type { PoseSnapshot } from '@/engine/deviceOutput/graphics/interpolation/PoseSnapshot';
import { isPositionable } from '@/engine/queries/Positionable/isPositionable';
import { lerpAngle } from '@/engine/math/lerpAngle';

// A correction fades out over about this long instead of showing as a jump.
const FADE_SECONDS = 0.1;
// Bigger corrections are real jumps (a respawn, a new round): show them at once.
const SNAP_METERS = 4;

type Offset = { x: number; y: number; angle: number };

// When a snapshot corrects the prediction, own entities would jump to the corrected place. This keeps the
// difference as an offset that fades out, so they glide there instead.
export class CorrectionSmoother {
  private offsets = new Map<string, Offset>();

  // Where the entities were drawn before the correction, and where they would be drawn after it.
  corrected(before: PoseSnapshot, after: PoseSnapshot): void {
    const offsets = new Map<string, Offset>();
    for (const [id, pose] of after) {
      const old = before.get(id);
      if (!old) continue;
      const x = old.position.x - pose.position.x;
      const y = old.position.y - pose.position.y;
      const turn = old.orientation - pose.orientation;
      if (Math.hypot(x, y) < SNAP_METERS) offsets.set(id, { x, y, angle: Math.atan2(Math.sin(turn), Math.cos(turn)) });
    }
    this.offsets = offsets;
  }

  clear(): void {
    this.offsets = new Map();
  }

  decay(seconds: number): void {
    const keep = Math.exp(-seconds / FADE_SECONDS);
    for (const offset of this.offsets.values()) {
      offset.x *= keep;
      offset.y *= keep;
      offset.angle *= keep;
    }
  }

  // Copies of the entities as they are drawn: alpha of the way from their previous step's pose, moved by what is
  // left of their offsets. The predicted entities themselves stay as they are.
  apply(entities: Map<string, Identifiable>, previous: PoseSnapshot = new Map(), alpha = 1): Map<string, Identifiable> {
    const shown = new Map<string, Identifiable>();
    for (const [id, entity] of entities) {
      if (!isPositionable(entity)) { shown.set(id, entity); continue; }
      const from = previous.get(id) ?? entity;
      const offset = this.offsets.get(id) ?? { x: 0, y: 0, angle: 0 };
      shown.set(id, posed(entity, from, alpha, offset));
    }
    return shown;
  }
}

function posed<T extends Identifiable & Positionable>(entity: T, from: Positionable, alpha: number, offset: Offset): T {
  const dx = entity.position.x - from.position.x;
  const dy = entity.position.y - from.position.y;
  const jumped = Math.hypot(dx, dy) > SNAP_METERS;
  const t = jumped ? 1 : alpha;
  const position = { x: from.position.x + dx * t + offset.x, y: from.position.y + dy * t + offset.y };
  return { ...entity, position, orientation: lerpAngle(from.orientation, entity.orientation, t) + offset.angle };
}
