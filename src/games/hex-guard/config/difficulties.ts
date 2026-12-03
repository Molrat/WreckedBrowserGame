import type { DifficultyTuning } from '@/games/hex-guard/state/DifficultyTuning';
import type { SettingValue } from '@/session/contract/SettingValue';

// The lobby's Difficulty setting: its values are the keys of this table.
export const DIFFICULTIES: Record<string, DifficultyTuning> = {
  easy: { enemySpeed: 0.8, waveSize: 0.75 },
  normal: { enemySpeed: 1, waveSize: 1 },
  hard: { enemySpeed: 1.25, waveSize: 1.3 },
};

export function difficultyFrom(value: SettingValue | undefined): DifficultyTuning {
  const key = typeof value === 'string' && Object.prototype.hasOwnProperty.call(DIFFICULTIES, value) ? value : 'normal';
  return { ...DIFFICULTIES[key] };
}
