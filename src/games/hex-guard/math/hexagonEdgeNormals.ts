import type { Vector2 } from '@/engine/math/Vector2';

// Outward normals of the edges of a hexagon whose corners lie at 0°, 60°, … (as regularPolygon(6, r) makes).
export const HEXAGON_EDGE_NORMALS: Vector2[] = [0, 1, 2, 3, 4, 5].map(i => {
  const angle = Math.PI / 6 + (i * Math.PI) / 3;
  return { x: Math.cos(angle), y: Math.sin(angle) };
});
