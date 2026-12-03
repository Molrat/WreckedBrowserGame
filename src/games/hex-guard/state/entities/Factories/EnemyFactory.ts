import type { Enemy } from '@/games/hex-guard/state/entities/Enemy';
import type { EnemyKind } from '@/games/hex-guard/config/EnemyKind';
import type { DifficultyTuning } from '@/games/hex-guard/state/DifficultyTuning';
import type { Vector2 } from '@/engine/math/Vector2';
import { nextId } from '@/engine/utils/id';
import { random } from '@/engine/utils/random';
import { ENEMY_BORDER_WIDTH, ENEMY_DEPTH, ENEMY_KINDS, ENEMY_MAX_SPIN } from '@/games/hex-guard/config/enemyKinds';
import { regularPolygon } from '@/games/hex-guard/math/regularPolygon';

export class EnemyFactory {
  // A spinning polygon of the given kind; EnemySteeringSystem points it at the core.
  static create(kind: EnemyKind, position: Vector2, difficulty: DifficultyTuning): Enemy {
    const tuning = ENEMY_KINDS[kind];
    return {
      id: nextId(),
      name: kind,
      position: { ...position },
      orientation: random() * 2 * Math.PI,
      shape: regularPolygon(tuning.sides, tuning.radius),
      fillColor: `${tuning.color}22`,
      borderColor: tuning.color,
      borderWidth: ENEMY_BORDER_WIDTH,
      depth: ENEMY_DEPTH,
      velocity: { x: 0, y: 0 },
      angularVelocity: (random() * 2 - 1) * ENEMY_MAX_SPIN,
      mass: 1,
      momentOfInertia: 1,
      forces: [],
      impulses: [],
      health: tuning.health,
      maxHealth: tuning.health,
      hitRadius: tuning.radius,
      seekSpeed: tuning.speed * difficulty.enemySpeed,
      coreDamage: tuning.coreDamage,
    };
  }
}
