import type { Vector2 } from '@/engine/math/Vector2';

// One expanding ring, private to BurstEffectRenderer.
export type BurstEffect = {
  position: Vector2;    // m
  color: string;        // '#rrggbb'
  radius: number;       // m, starting size
  startTime: number;    // ms, performance.now()
  duration: number;     // ms
};
