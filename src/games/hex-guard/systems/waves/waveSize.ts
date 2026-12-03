import type { DifficultyTuning } from '@/games/hex-guard/state/DifficultyTuning';
import { WAVE } from '@/games/hex-guard/config/waveConstants';

// How many enemies a wave has: more each wave, more with more players, scaled by difficulty.
export function waveSize(wave: number, players: number, difficulty: DifficultyTuning): number {
  const base = WAVE.baseSize + WAVE.growthPerWave * (wave - 1);
  const playerFactor = 1 + WAVE.extraPerPlayer * (Math.max(1, players) - 1);
  return Math.max(1, Math.round(base * playerFactor * difficulty.waveSize));
}
