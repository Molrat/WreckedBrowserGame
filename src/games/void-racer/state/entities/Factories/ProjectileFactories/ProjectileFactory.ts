import { IProjectileFactory } from "@/engine/systems/WeaponSystems/projectiles/IProjectileFactory";
import { Vector2 } from "@/engine/math/Vector2";
import { FireResult } from "@/engine/systems/WeaponSystems/projectiles/FireResult";
import { createProjectile } from "@/engine/systems/WeaponSystems/projectiles/createProjectile";
import { getProjectileSettings } from "@/games/void-racer/config/projectileSettings/projectileSettingsMap";

export class ProjectileFactory implements IProjectileFactory {
  create(
    type: string,
    position: Vector2,
    orientation: number,
    ownerId: string,
    ownerVelocity: Vector2,
    gameTime: number
  ): FireResult {
    const settings = getProjectileSettings(type);
    return createProjectile(settings, position, orientation, ownerId, ownerVelocity, gameTime);
  }
}
