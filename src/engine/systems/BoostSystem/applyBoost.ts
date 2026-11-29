import type { IBoostable } from '@/engine/queries/Boostable/IBoostable';
import { perpendicular, angleToUnitVector, scale } from '@/engine/math/Vector2';

export function applyBoost(e: IBoostable): void {
  const { boostLeft, boostRight, boostBack } = e;
  if (!boostLeft && !boostRight && !boostBack) return;

  const forward = angleToUnitVector(e.orientation);
  let impulse: { x: number; y: number } | null = null;

  if (boostLeft) {
    // Left boost (sideways)
    const sideways = perpendicular(forward); // left of forward
    impulse = scale(sideways, 1 * e.boostImpulse);
  } else if (boostRight) {
    // Right boost (sideways)
    const sideways = perpendicular(forward); // left of forward
    impulse = scale(sideways, -1 * e.boostImpulse);
  } else if (boostBack) {
    // Backwards boost
    impulse = scale(forward, -1 * e.boostImpulse);
  }

  if (impulse) {
    e.impulses.push({ impulse, localContactPoint: { x: 0, y: 0 } });
    e.boostCooldown = e.boostCooldownMax;
  }
}
