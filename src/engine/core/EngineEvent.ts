import type { Vector2 } from '@/engine/math/Vector2';

// Events emitted by engine systems. Games define their own event union that includes these.
export type EngineEvent =
  | { type: 'OutOfAmmo'; position: Vector2; color: string }
  | { type: 'ProjectileFired'; projectileType: string; position: Vector2 }
  | { type: 'HitByProjectile'; projectileType: string; position: Vector2; color: string; damage: number }
  | { type: 'Collision'; position: Vector2; impulseMagnitude: number }
  | { type: 'WeaponPickup'; position: Vector2 }
  | { type: 'MissileLockOn'; missileId: string; targetId: string };

export type AnyEvent = { type: string };
