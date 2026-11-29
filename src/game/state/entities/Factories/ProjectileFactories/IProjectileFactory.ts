import { Vector2 } from "@/math/Vector2";
import { FireResult } from "./FireResult";

export interface IProjectileFactory {
  create(
    type: string,
    position: Vector2,
    orientation: number,
    ownerId: string,
    ownerVelocity: Vector2,
    gameTime: number
  ): FireResult;
}
