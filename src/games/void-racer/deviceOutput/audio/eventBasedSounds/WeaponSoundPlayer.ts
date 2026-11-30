import { ISoundPlayer } from "@/engine/deviceOutput/audio/ISoundPlayer";
import { GameEvent } from "@/games/void-racer/events/eventTypes/GameEvent";
import { ProjectileType } from "@/games/void-racer/state/components/ProjectileType";
import { AudioCache } from "@/games/void-racer/deviceOutput/audio/eventBasedSounds/AudioCache";

const weaponSoundKeys: Record<ProjectileType, { fire: string; impact: string }> = {
  machineGunBullet: { fire: 'machine_gun_fire', impact: 'bullet_impact' },
  missile:          { fire: 'missile_launch', impact: 'explosion' },
  laserBeam:        { fire: 'laser_beam_fire', impact: 'sonic_boom' },
  mine:             { fire: 'drop_mine', impact: 'explosion' },
  cannonball:       { fire: 'explosion', impact: 'explosion' },
  boosterFlame:     { fire: 'machine_gun_fire', impact: 'bullet_impact' },
};

function soundKeysFor(projectileType: string): { fire: string; impact: string } | undefined {
  return (weaponSoundKeys as Record<string, { fire: string; impact: string }>)[projectileType];
}

export class WeaponSoundPlayer implements ISoundPlayer {
  constructor(private audioCache: AudioCache) {}

  play(events: GameEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'ProjectileFired') {
        const keys = soundKeysFor(ev.projectileType);
        if (keys) this.playSound(keys.fire);
      } else if (ev.type === 'HitByProjectile') {
        const keys = soundKeysFor(ev.projectileType);
        if (keys) this.playSound(keys.impact);
      } else if (ev.type === 'MissileLockOn') {
        this.playSound('target_lock');
      }
    }
  }

  private playSound(key: string): void {
    const audio = this.audioCache.get(key);
    try {
      audio.currentTime = 0;
      audio.volume = 0.5;
      void audio.play();
    } catch { /* autoplay blocked */ }
  }
}
