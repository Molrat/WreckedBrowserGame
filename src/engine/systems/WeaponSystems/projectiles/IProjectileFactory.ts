import { Vector2 } from "@/engine/math/Vector2";
import { FireResult } from "@/engine/systems/WeaponSystems/projectiles/FireResult";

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
