import { CollisionResult } from "./CollisionResult";
import { CollisionBody } from "./CollisionBody";
import { CollisionManifold } from "@/math/collision/CollisionManifold";

export interface ICollisionComputer {
  detectCollision(a: CollisionBody, b: CollisionBody): CollisionManifold | null;
  resolveCollision(a: CollisionBody, b: CollisionBody, manifold: CollisionManifold): CollisionResult | null;
}
