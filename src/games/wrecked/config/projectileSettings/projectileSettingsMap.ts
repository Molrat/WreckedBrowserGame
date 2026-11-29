import { ProjectileType } from "@/games/wrecked/state/components/ProjectileType";
import { ProjectileSettings } from "@/engine/systems/WeaponSystems/projectiles/ProjectileSettings";
import { laserBeamSettings } from "@/games/wrecked/config/projectileSettings/laserBeamSettings";
import { machineGunBulletSettings } from "@/games/wrecked/config/projectileSettings/machineGunBulletSettings";
import { mineSettings } from "@/games/wrecked/config/projectileSettings/mineSettings";
import { missileSettings } from "@/games/wrecked/config/projectileSettings/missileSettings";
import { cannonballSettings } from "@/games/wrecked/config/projectileSettings/cannonballSettings";
import { boosterFlameSettings } from "@/games/wrecked/config/projectileSettings/boosterFlameSettings";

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
