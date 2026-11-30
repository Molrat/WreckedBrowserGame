import machineGunFireUrl from "@/games/void-racer/assets/sounds/machine_gun_fire.wav";
import bulletImpactUrl from "@/games/void-racer/assets/sounds/bullet_impact.wav";
import missileLaunchUrl from "@/games/void-racer/assets/sounds/missile_launch.wav";
import explosionUrl from "@/games/void-racer/assets/sounds/explosion.wav";
import laserBeamFireUrl from "@/games/void-racer/assets/sounds/laser_beam_fire.wav";
import sonicBoomUrl from "@/games/void-racer/assets/sounds/sonic_boom.wav";
import dropMineUrl from "@/games/void-racer/assets/sounds/drop_mine.wav";
import collisionUrl from "@/games/void-racer/assets/sounds/collision.flac";
import mountUrl from "@/games/void-racer/assets/sounds/mount.wav";
import playerJoinedUrl from "@/games/void-racer/assets/sounds/playerJoined.mp3";
import playerReadyUrl from "@/games/void-racer/assets/sounds/playerReady.mp3";
import countDownUrl from "@/games/void-racer/assets/sounds/count_down.wav";
import countDownGoUrl from "@/games/void-racer/assets/sounds/count_down_go.wav";
import targetLockUrl from "@/games/void-racer/assets/sounds/target_lock.wav";
import engineUrl from "@/games/void-racer/assets/sounds/engine.wav";
import engine2Url from "@/games/void-racer/assets/sounds/engine_2.wav";

export class AudioCache {
  private cache: Map<string, HTMLAudioElement> = new Map();

  constructor() {
    this.preloadSound('machine_gun_fire', machineGunFireUrl);
    this.preloadSound('bullet_impact', bulletImpactUrl);
    this.preloadSound('missile_launch', missileLaunchUrl);
    this.preloadSound('explosion', explosionUrl);
    this.preloadSound('laser_beam_fire', laserBeamFireUrl);
    this.preloadSound('sonic_boom', sonicBoomUrl);
    this.preloadSound('drop_mine', dropMineUrl);
    this.preloadSound('collision', collisionUrl);
    this.preloadSound('mount', mountUrl);
    this.preloadSound('player_joined', playerJoinedUrl);
    this.preloadSound('player_ready', playerReadyUrl);
    this.preloadSound('count_down', countDownUrl);
    this.preloadSound('count_down_go', countDownGoUrl);
    this.preloadSound('target_lock', targetLockUrl);
    this.preloadSound('engine', engineUrl);
    this.preloadSound('engine_2', engine2Url);
  }

  private preloadSound(key: string, url: string): void {
    const audio = new Audio(url);
    audio.preload = 'auto';
    this.cache.set(key, audio);
  }

  get(key: string): HTMLAudioElement {
    const audio = this.cache.get(key);
    if (!audio) throw new Error(`Audio not found: ${key}`);
    return audio;
  }
}
