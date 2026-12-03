import type { Vector2 } from '@/engine/math/Vector2';
import { distance } from '@/engine/math/Vector2';

// True when two circles (centre, radius in meters) overlap.
export function circlesTouch(a: Vector2, radiusA: number, b: Vector2, radiusB: number): boolean {
  return distance(a, b) < radiusA + radiusB;
}
