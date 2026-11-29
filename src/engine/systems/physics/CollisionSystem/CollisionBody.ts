import { Vector2 } from "@/engine/math/Vector2";

// Physics view of a solid entity. Inverse mass 0 means infinite mass (kinematic or static).
export type CollisionBody = {
  position: Vector2;
  orientation: number;
  shape: Vector2[];
  velocity: Vector2;
  angularVelocity: number;
  inverseMass: number;
  inverseMomentOfInertia: number;
};
