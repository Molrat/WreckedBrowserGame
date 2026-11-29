import { Vector2 } from "@/engine/math/Vector2";

export type CollisionResult = {
  impulseOnA: Vector2;        // impulse to apply to body A (N·s)
  impulseOnB: Vector2;        // impulse to apply to body B (N·s)
  contactPointLocalA: Vector2; // contact point in A's local frame
  contactPointLocalB: Vector2; // contact point in B's local frame
  damageA: number;
  damageB: number;
};
