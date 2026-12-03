import type { Vector2 } from '@/engine/math/Vector2';

// The corners of a regular polygon around the origin, the first corner at startAngle (radians, CCW from +X).
export function regularPolygon(sides: number, radius: number, startAngle = 0): Vector2[] {
  const points: Vector2[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = startAngle + (i * 2 * Math.PI) / sides;
    points.push({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
  }
  return points;
}
