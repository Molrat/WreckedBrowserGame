import type { EnemyKind } from '@/games/hex-guard/config/EnemyKind';
import { random } from '@/engine/utils/random';
import { WAVE } from '@/games/hex-guard/config/waveConstants';

// Early waves are all triangles; squares and then pentagons mix in as waves go on.
export function pickEnemyKind(wave: number): EnemyKind {
  const roll = random();
  const pentagonChance = chance(wave, WAVE.pentagonsFromWave, 0.08, 0.3);
  const squareChance = chance(wave, WAVE.squaresFromWave, 0.12, 0.4);
  if (roll < pentagonChance) return 'pentagon';
  if (roll < pentagonChance + squareChance) return 'square';
  return 'triangle';
}

function chance(wave: number, fromWave: number, perWave: number, max: number): number {
  return wave < fromWave ? 0 : Math.min(max, perWave * (wave - fromWave + 1));
}
