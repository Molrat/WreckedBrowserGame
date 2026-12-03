import type { Vector2 } from '@/engine/math/Vector2';
import type { EngineEvent } from '@/engine/core/EngineEvent';

export type GameEvent =
  | EngineEvent
  | { type: 'EnemyDestroyed'; position: Vector2; color: string; radius: number }
  | { type: 'CoreHit'; position: Vector2; damage: number }
  | { type: 'WaveStarted'; wave: number };
