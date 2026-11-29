import { ProjectileType } from "@/games/wrecked/state/components/ProjectileType";

import machineGunFireUrl from "@/games/wrecked/assets/sounds/machine_gun_fire.wav";
import bulletImpactUrl from "@/games/wrecked/assets/sounds/bullet_impact.wav";
import missileLaunchUrl from "@/games/wrecked/assets/sounds/missile_launch.wav";
import explosionUrl from "@/games/wrecked/assets/sounds/explosion.wav";
import laserBeamFireUrl from "@/games/wrecked/assets/sounds/laser_beam_fire.wav";
import sonicBoomUrl from "@/games/wrecked/assets/sounds/sonic_boom.wav";
import dropMineUrl from "@/games/wrecked/assets/sounds/drop_mine.wav";

type SoundPair = { fire: string; impact: string };

export const weaponSoundMap: Record<ProjectileType, SoundPair> = {
  machineGunBullet: { fire: machineGunFireUrl, impact: bulletImpactUrl },
  missile:          { fire: missileLaunchUrl,   impact: explosionUrl },
  laserBeam:        { fire: laserBeamFireUrl,   impact: sonicBoomUrl },
  mine:             { fire: dropMineUrl,        impact: explosionUrl },
  cannonball:       { fire: explosionUrl,       impact: explosionUrl },
  boosterFlame:     { fire: machineGunFireUrl,   impact: bulletImpactUrl },
};
