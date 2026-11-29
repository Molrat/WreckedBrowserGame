import type { Vector2 } from '@/engine/math/Vector2';

// A body that moves along a scripted path: it pushes others but is never pushed itself
// (infinite mass). Moved by KinematicMotionSystem.
export type Kinematic = {
  kinematic: true;
  velocity: Vector2;        // m/s
  angularVelocity: number;  // rad/s
};
