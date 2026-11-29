import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isHomingProjectile } from '@/engine/queries/HomingProjectile/isHomingProjectile';
import { isTargetable } from '@/engine/queries/Targetable/isTargetable';
import { subtract, normalize, scale, dotProduct, angleToUnitVector, length, perpendicular, vectorToAngle, add } from '@/engine/math/Vector2';
import { estimateInterceptTime } from '@/engine/math/estimateInterceptTime';
import type { HomingConfig } from '@/engine/systems/WeaponSystems/HomingConfig';
import { IHomingProjectile } from '@/engine/queries/HomingProjectile/IHomingProjectile';
import { Identifiable } from '@/engine/state/components/Identifiable';
import { Positionable } from '@/engine/state/components/Positionable';
import { Movable } from '@/engine/state/components/Movable';

export class HomingMissileSystem implements ISystem {
  constructor(private config: HomingConfig) {}

  private _previousTargets: Map<string, string> = new Map(); // missileId -> targetId
  update(state: EngineState, _eventBus: EventBus, _dt: number): void {
    const missiles = state.entities.filter(isHomingProjectile);
    const targets = state.entities.filter(isTargetable);
    let newMissileTargetPairs: Map<string, string> = new Map(); // [missileId, targetId]
    for (const missile of missiles) {
      missile.orientation = vectorToAngle(missile.velocity);
      const active = state.time.total - missile.spawnTime >= this.config.activationDelay;
      if (!active) continue;
      this.applyThrust(missile);
      const target = this.findTarget(missile, targets);
      if (!target) continue;
      if (this._previousTargets.get(missile.id) !== target.id) {
        _eventBus.emit({ type: 'MissileLockOn', missileId: missile.id, targetId: target.id });
      }
      this.steerToward(missile, target);
      newMissileTargetPairs.set(missile.id, target.id);
    }
    this._previousTargets = newMissileTargetPairs;
  }

  private findTarget(
    missile: Identifiable & IHomingProjectile,
    candidates: (Identifiable & Positionable & Movable)[]
  ): (Identifiable & Positionable & Movable) | undefined {
    const forward = angleToUnitVector(missile.orientation);
    let bestDist = this.config.range;
    let bestTarget: (Identifiable & Positionable & Movable) | undefined;

    for (const candidate of candidates) {
      if (candidate.id === missile.ownerId) continue;
      const toTarget = subtract(candidate.position, missile.position);
      const dist = length(toTarget);
      if (dist > this.config.range || dist < 0.01) continue;
      const dir = normalize(toTarget);
      const dot = dotProduct(forward, dir);
      if (dot < Math.cos(this.config.fieldOfView / 2)) continue;
      if (dist < bestDist) {
        bestDist = dist;
        bestTarget = candidate;
      }
    }
    return bestTarget;
  }

  private applyThrust(missile: Identifiable & IHomingProjectile): void {
    const forward = angleToUnitVector(missile.orientation);
    const thrust = scale(forward, this.config.thrustForce);
    missile.forces.push({ force: thrust, localContactPoint: { x: 0, y: 0 } });
  }

  private steerToward(
    missile: Identifiable & IHomingProjectile,
    target: Positionable & Movable
  ): void {
    const toTarget = subtract(target.position, missile.position);
    const dist = length(toTarget);
    if (dist < 0.01) return;

    const dir = normalize(toTarget);
    const missileSpeed = length(missile.velocity);
    const targetRecession = dotProduct(target.velocity, dir);
    const accel = this.config.thrustForce / missile.mass;
    const t = estimateInterceptTime(dist, targetRecession, missileSpeed, accel);

    const predictedPos = add(target.position, scale(target.velocity, t));
    const toPredicted = normalize(subtract(predictedPos, missile.position));
    const forward = angleToUnitVector(missile.orientation);
    const sideways = perpendicular(forward);
    const lateralComponent = dotProduct(toPredicted, sideways);
    const steerForce = scale(sideways, lateralComponent * this.config.homingForce);
    missile.forces.push({ force: steerForce, localContactPoint: { x: 0, y: 0 } });
  }
}
