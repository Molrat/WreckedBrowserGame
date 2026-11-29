import { EventBus } from "@/game/events/EventBus";
import { isCollidable } from "@/game/queries/Collidable/isCollidable";
import { ICollidable } from "@/game/queries/Collidable/ICollidable";
import { isDamageable } from "@/game/queries/Damageable/isDamageable";
import { ICollisionComputer } from "./ICollisionComputer";
import { ISystem } from "@/game/systems/ISystem";
import { length } from "@/math/Vector2";
import type { GameState } from "@/game/state/GameState";

export class CollisionSystem implements ISystem {
  constructor(private collisionComputer: ICollisionComputer) {}

  update(state: GameState, eventBus: EventBus, dt: number): void {
    const bodies = state.entities.filter(isCollidable);
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        this.handlePair(bodies[i], bodies[j], eventBus);
      }
    }
  }

  private handlePair(a: ICollidable, b: ICollidable, eventBus: EventBus): void {
    const manifold = this.collisionComputer.detectCollision(a, b);
    if (!manifold) return;

    const result = this.collisionComputer.resolveCollision(a, b, manifold);
    if (result) {
      a.impulses.push({ impulse: result.impulseOnA, localContactPoint: result.contactPointLocalA });
      b.impulses.push({ impulse: result.impulseOnB, localContactPoint: result.contactPointLocalB });
      if (isDamageable(a)) a.health = Math.max(0, a.health - result.damageA);
      if (isDamageable(b)) b.health = Math.max(0, b.health - result.damageB);
      eventBus.emit({
        type: 'Collision',
        position: { x: manifold.contactPoint.x, y: manifold.contactPoint.y },
        impulseMagnitude: length(result.impulseOnA),
      });
    }

    this.separate(a, b, manifold.normal, manifold.penetration);
  }

  private separate(
    a: ICollidable, b: ICollidable,
    normal: { x: number; y: number }, penetration: number
  ): void {
    const totalMass = a.mass + b.mass;
    const moveA = penetration * (b.mass / totalMass);
    const moveB = penetration * (a.mass / totalMass);
    a.position.x -= normal.x * moveA;
    a.position.y -= normal.y * moveA;
    b.position.x += normal.x * moveB;
    b.position.y += normal.y * moveB;
  }
}
