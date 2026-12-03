import type { Bullet } from '@/games/hex-guard/state/entities/Bullet';
import type { Vector2 } from '@/engine/math/Vector2';
import { nextId } from '@/engine/utils/id';
import { scale, vectorToAngle } from '@/engine/math/Vector2';
import { BULLET } from '@/games/hex-guard/config/bulletConstants';
import { regularPolygon } from '@/games/hex-guard/math/regularPolygon';

export class BulletFactory {
  // A shot from origin along the unit vector direction, in the shooter's colour.
  static create(shooterId: string, origin: Vector2, direction: Vector2, color: string): Bullet {
    return {
      id: nextId(),
      position: { ...origin },
      orientation: vectorToAngle(direction),
      shape: regularPolygon(4, BULLET.size),
      fillColor: color,
      borderColor: null,
      borderWidth: null,
      depth: BULLET.depth,
      velocity: scale(direction, BULLET.speed),
      angularVelocity: 0,
      mass: 1,
      momentOfInertia: 1,
      forces: [],
      impulses: [],
      lifetime: BULLET.lifetime,
      maxLifetime: BULLET.lifetime,
      fades: false,
      hitRadius: BULLET.hitRadius,
      shooterId,
      shotDamage: BULLET.damage,
    };
  }
}
