import { ProjectileType } from "@/games/void-racer/state/components/ProjectileType";
import { ProjectileSettings } from "@/engine/systems/WeaponSystems/projectiles/ProjectileSettings";
import { laserBeamSettings } from "@/games/void-racer/config/projectileSettings/laserBeamSettings";
import { machineGunBulletSettings } from "@/games/void-racer/config/projectileSettings/machineGunBulletSettings";
import { mineSettings } from "@/games/void-racer/config/projectileSettings/mineSettings";
import { missileSettings } from "@/games/void-racer/config/projectileSettings/missileSettings";
import { cannonballSettings } from "@/games/void-racer/config/projectileSettings/cannonballSettings";
import { boosterFlameSettings } from "@/games/void-racer/config/projectileSettings/boosterFlameSettings";

const projectileSettingsMap: Record<ProjectileType, ProjectileSettings> = {
  laserBeam: laserBeamSettings,
  machineGunBullet: machineGunBulletSettings,
  mine: mineSettings,
  missile: missileSettings,
  cannonball: cannonballSettings,
  boosterFlame: boosterFlameSettings,
};

export function getProjectileSettings(type: string): ProjectileSettings {
  const settings = (projectileSettingsMap as Record<string, ProjectileSettings>)[type];
  if (!settings) throw new Error(`Unknown projectile type: ${type}`);
  return settings;
}
