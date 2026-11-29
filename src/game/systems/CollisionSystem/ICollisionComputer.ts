import { CollisionResult } from "./CollisionResult";
import { ICollidable } from "@/game/queries/Collidable/ICollidable";
import { CollisionManifold } from "@/math/collision/CollisionManifold";

export interface ICollisionComputer {
  detectCollision(a: ICollidable, b: ICollidable): CollisionManifold | null;
  resolveCollision(a: ICollidable, b: ICollidable, manifold: CollisionManifold): CollisionResult | null;
}
