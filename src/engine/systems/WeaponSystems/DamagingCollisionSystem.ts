import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isDamagingPhysical } from "@/engine/queries/DamagingPhysical/isDamagingPhysical";
import { isDamageableMovable } from "@/engine/queries/DamageableMovable/isDamageableMovable";
import { IDamagingPhysical } from "@/engine/queries/DamagingPhysical/IDamagingPhysical";
import { IDamageableMovable } from "@/engine/queries/DamageableMovable/IDamageableMovable";
import { Identifiable } from "@/engine/state/components/Identifiable";
import { detectPolygonCollision } from "@/engine/math/collision/detectPolygonCollision";
import { transformPolygonToWorld } from "@/engine/math/collision/transformPolygon";
import { angleToUnitVector, scale, rotate, subtract, length, normalize } from "@/engine/math/Vector2";

export class DamagingCollisionSystem implements ISystem {
  // spinOnHitMultiplier moves the hit point outward so hits cause more dramatic spins
  constructor(private spinOnHitMultiplier: number = 1) {}

  update(state: EngineState, _eventBus: EventBus, _dt: number): void {
    const damagers = state.entities.filter(isDamagingPhysical);
    const targets = state.entities.filter(isDamageableMovable);
    const toRemove: string[] = [];

    for (const dmg of damagers) {
      this.checkCollisions(_eventBus,dmg, targets, toRemove);
    }
    if (toRemove.length > 0) {
      state.entities = state.entities.filter(e => !toRemove.includes(e.id));
    }
  }

  private checkCollisions(
    eventBus: EventBus,
    damaging: Identifiable & IDamagingPhysical,
    targets: (Identifiable & IDamageableMovable)[],
    toRemove: string[]
  ): void {
    const dmgPoly = transformPolygonToWorld(damaging.shape, damaging.position, damaging.orientation);
    for (const target of targets) {
      if (damaging.ownerId === target.id) continue;
      if (damaging.id === target.id) continue;
      if (toRemove.includes(damaging.id)) return;
      const targetPoly = transformPolygonToWorld(
        target.shape, target.position, target.orientation
      );
      const manifold = detectPolygonCollision(dmgPoly, targetPoly);
      if (!manifold) continue;
      this.applyDamageAndImpulse(eventBus, damaging, target, manifold);
      if (damaging.destroyOnHit) toRemove.push(damaging.id);
    }
  }

  private applyDamageAndImpulse(
    eventBus: EventBus,
    dmg: IDamagingPhysical,
    target: IDamageableMovable,
    manifold: { contactPoint: { x: number; y: number } }
  ): void {
    target.health = Math.max(0, target.health - dmg.damage);
    const impulseDir = length(dmg.velocity) > 0.3 ? angleToUnitVector(dmg.orientation) : normalize(subtract(target.position, dmg.position));
    const impulse = scale(impulseDir, dmg.impulseMagnitude);
    const contactLocal = rotate(
      subtract(manifold.contactPoint, target.position),
      -target.orientation
    );
    const scaledContactLocal = scale(contactLocal, this.spinOnHitMultiplier);
    target.impulses.push({ impulse, localContactPoint: scaledContactLocal });
    eventBus.emit({
      type: 'HitByProjectile',
      projectileType: dmg.projectileType,
      position: manifold.contactPoint,
      color: dmg.borderColor ?? target.borderColor ?? '#ff0000',
      damage: dmg.damage
    });
  }
}
