import { nextId } from "@/engine/utils/id";
import { WeaponWithAmmo } from "@/games/void-racer/state/entities/WeaponWithAmmo";
import { Vector2 } from "@/engine/math/Vector2";
import {
  LASER_CANNON_SHAPE,
  LASER_CANNON_MOUNT_OFFSET,
  LASER_CANNON_FILL,
  LASER_CANNON_BORDER,
  LASER_CANNON_DEPTH,
} from "@/games/void-racer/config/weaponConstants";

export function createLaserCannon(
  position: Vector2,
  spawnPlatformIndex: number
): WeaponWithAmmo {
  return {
    id: nextId(),
    position: { x: position.x, y: position.y },
    orientation: 0,
    shape: LASER_CANNON_SHAPE.map(v => ({ ...v })),
    fillColor: LASER_CANNON_FILL,
    borderColor: LASER_CANNON_BORDER,
    borderWidth: 2,
    depth: LASER_CANNON_DEPTH,
    mountedOnId: null,
    relativePosition: { ...LASER_CANNON_MOUNT_OFFSET },
    relativeOrientation: 0,
    currentAmmo: 1,
    maxAmmo: 1,
    fireRate: null,
    fireCooldown: 0,
    projectileType: 'laserBeam',
    spawnPlatformIndex,
    velocity: { x: 0, y: 0 },
    angularVelocity: 1,
    mass: 10,
    momentOfInertia: 10,
    forces: [],
    impulses: [],
  };
}
