import { CollisionResult } from "@/engine/systems/physics/CollisionSystem/CollisionResult";
import { CollisionBody } from "@/engine/systems/physics/CollisionSystem/CollisionBody";
import { CollisionManifold } from "@/engine/math/collision/CollisionManifold";

export interface ICollisionComputer {
  detectCollision(a: CollisionBody, b: CollisionBody): CollisionManifold | null;
  resolveCollision(a: CollisionBody, b: CollisionBody, manifold: CollisionManifold): CollisionResult | null;
}
