import { WAVE } from '@/games/hex-guard/config/waveConstants';

// Seconds between two enemies of the given wave: later waves arrive faster.
export function spawnInterval(wave: number): number {
  return Math.max(WAVE.minSpawnInterval, WAVE.spawnInterval - WAVE.spawnIntervalDropPerWave * (wave - 1));
}
