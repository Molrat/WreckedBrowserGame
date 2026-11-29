import type { EventBus } from '@/engine/core/EventBus';
import { isCollidable } from "@/engine/queries/Collidable/isCollidable";
import { ICollidable } from "@/engine/queries/Collidable/ICollidable";
import { isDamageable } from "@/engine/queries/Damageable/isDamageable";
import { isMovable } from "@/engine/queries/Movable/isMovable";
import { isKinematic } from "@/engine/queries/Kinematic/isKinematic";
import { ICollisionComputer } from "@/engine/systems/physics/CollisionSystem/ICollisionComputer";
import { CollisionBody } from "@/engine/systems/physics/CollisionSystem/CollisionBody";
import { CollisionResult } from "@/engine/systems/physics/CollisionSystem/CollisionResult";
import type { ISystem } from '@/engine/core/ISystem';
import { length } from "@/engine/math/Vector2";
import type { EngineState } from '@/engine/core/EngineState';

type Collider = { entity: ICollidable; body: CollisionBody };

export class CollisionSystem implements ISystem {
  constructor(private collisionComputer: ICollisionComputer) {}

  update(state: EngineState, eventBus: EventBus, dt: number): void {
    const colliders = state.entities.filter(isCollidable).map(toCollider);
    for (let i = 0; i < colliders.length; i++) {
      for (let j = i + 1; j < colliders.length; j++) {
        this.handlePair(colliders[i], colliders[j], eventBus);
      }
    }
  }

  private handlePair(a: Collider, b: Collider, eventBus: EventBus): void {
    // Two bodies that cannot be pushed (kinematic/static) never need resolving.
    if (a.body.inverseMass === 0 && b.body.inverseMass === 0) return;

    const manifold = this.collisionComputer.detectCollision(a.body, b.body);
    if (!manifold) return;

    const result = this.collisionComputer.resolveCollision(a.body, b.body, manifold);
    if (result) {
      this.applyResult(a.entity, b.entity, result);
      eventBus.emit({
        type: 'Collision',
        position: { x: manifold.contactPoint.x, y: manifold.contactPoint.y },
        impulseMagnitude: length(result.impulseOnA),
      });
    }

    this.separate(a.body, b.body, manifold.normal, manifold.penetration);
  }

  private applyResult(a: ICollidable, b: ICollidable, result: CollisionResult): void {
    if (isMovable(a)) a.impulses.push({ impulse: result.impulseOnA, localContactPoint: result.contactPointLocalA });
    if (isMovable(b)) b.impulses.push({ impulse: result.impulseOnB, localContactPoint: result.contactPointLocalB });
    if (isDamageable(a)) a.health = Math.max(0, a.health - result.damageA);
    if (isDamageable(b)) b.health = Math.max(0, b.health - result.damageB);
  }

  // Push the bodies apart, each in proportion to its inverse mass (immovable bodies stay put).
  private separate(
    a: CollisionBody, b: CollisionBody,
    normal: { x: number; y: number }, penetration: number
  ): void {
    const totalInverseMass = a.inverseMass + b.inverseMass;
    const moveA = penetration * (a.inverseMass / totalInverseMass);
    const moveB = penetration * (b.inverseMass / totalInverseMass);
    a.position.x -= normal.x * moveA;
    a.position.y -= normal.y * moveA;
    b.position.x += normal.x * moveB;
    b.position.y += normal.y * moveB;
  }
}

function toCollider(entity: ICollidable): Collider {
  // position is shared by reference, so separating the body moves the entity.
  const base = { position: entity.position, orientation: entity.orientation, shape: entity.shape };
  if (isMovable(entity)) {
    return { entity, body: {
      ...base,
      velocity: entity.velocity,
      angularVelocity: entity.angularVelocity,
      inverseMass: 1 / entity.mass,
      inverseMomentOfInertia: 1 / entity.momentOfInertia,
    } };
  }
  if (isKinematic(entity)) {
    return { entity, body: {
      ...base,
      velocity: entity.velocity,
      angularVelocity: entity.angularVelocity,
      inverseMass: 0,
      inverseMomentOfInertia: 0,
    } };
  }
  return { entity, body: {
    ...base,
    velocity: { x: 0, y: 0 },
    angularVelocity: 0,
    inverseMass: 0,
    inverseMomentOfInertia: 0,
  } };
}
