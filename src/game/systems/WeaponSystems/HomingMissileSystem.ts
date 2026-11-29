import { ISystem } from '@/game/systems/ISystem';
import { GameState } from '@/game/state/GameState';
import { EventBus } from '@/game/events/EventBus';
import { isHomingProjectile } from '@/game/queries/HomingProjectile/isHomingProjectile';
import { isTargetable } from '@/game/queries/Targetable/isTargetable';
import { subtract, normalize, scale, dotProduct, angleToUnitVector, length, perpendicular, vectorToAngle, add } from '@/math/Vector2';
import { estimateInterceptTime } from '@/math/estimateInterceptTime';
import { MISSILE_HOMING_FORCE, MISSILE_HOMING_RANGE, MISSILE_HOMING_FOV, MISSILE_THRUST_FORCE, MISSILE_ACTIVATION_DELAY } from '@/game/config/weaponConstants';
import { IHomingProjectile } from '@/game/queries/HomingProjectile/IHomingProjectile';
import { Identifiable } from '@/game/state/components/Identifiable';
import { Positionable } from '@/game/state/components/Positionable';
import { Movable } from '@/game/state/components/Movable';

export class HomingMissileSystem implements ISystem {
  private _previousTargets: Map<string, string> = new Map(); // missileId -> targetId
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== null) return;
    const missiles = state.entities.filter(isHomingProjectile);
    const targets = state.entities.filter(isTargetable);
    let newMissileTargetPairs: Map<string, string> = new Map(); // [missileId, targetId]
    for (const missile of missiles) {
      missile.orientation = vectorToAngle(missile.velocity);
      const active = state.time.total - missile.spawnTime >= MISSILE_ACTIVATION_DELAY;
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
    let bestDist = MISSILE_HOMING_RANGE;
    let bestTarget: (Identifiable & Positionable & Movable) | undefined;

    for (const candidate of candidates) {
      if (candidate.id === missile.ownerId) continue;
      const toTarget = subtract(candidate.position, missile.position);
      const dist = length(toTarget);
      if (dist > MISSILE_HOMING_RANGE || dist < 0.01) continue;
      const dir = normalize(toTarget);
      const dot = dotProduct(forward, dir);
      if (dot < Math.cos(MISSILE_HOMING_FOV / 2)) continue;
      if (dist < bestDist) {
        bestDist = dist;
        bestTarget = candidate;
      }
    }
    return bestTarget;
  }

  private applyThrust(missile: Identifiable & IHomingProjectile): void {
    const forward = angleToUnitVector(missile.orientation);
    const thrust = scale(forward, MISSILE_THRUST_FORCE);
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
    const accel = MISSILE_THRUST_FORCE / missile.mass;
    const t = estimateInterceptTime(dist, targetRecession, missileSpeed, accel);

    const predictedPos = add(target.position, scale(target.velocity, t));
    const toPredicted = normalize(subtract(predictedPos, missile.position));
    const forward = angleToUnitVector(missile.orientation);
    const sideways = perpendicular(forward);
    const lateralComponent = dotProduct(toPredicted, sideways);
    const steerForce = scale(sideways, lateralComponent * MISSILE_HOMING_FORCE);
    missile.forces.push({ force: steerForce, localContactPoint: { x: 0, y: 0 } });
  }
}
