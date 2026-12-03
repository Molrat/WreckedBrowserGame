import type { EnemyKind } from '@/games/hex-guard/config/EnemyKind';
import type { EnemyTuning } from '@/games/hex-guard/config/EnemyTuning';

export const ENEMY_KINDS: Record<EnemyKind, EnemyTuning> = {
  triangle: { sides: 3, radius: 1.0, health: 1, speed: 4.5, coreDamage: 1, color: '#ff3366' },
  square: { sides: 4, radius: 1.2, health: 3, speed: 3.2, coreDamage: 2, color: '#ffaa00' },
  pentagon: { sides: 5, radius: 1.5, health: 6, speed: 2.2, coreDamage: 3, color: '#aa66ff' },
};

export const ENEMY_DEPTH = 10;
export const ENEMY_BORDER_WIDTH = 3;   // px
export const ENEMY_MAX_SPIN = 1.5;     // rad/s
