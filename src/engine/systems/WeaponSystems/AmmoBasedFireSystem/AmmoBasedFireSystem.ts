import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isWeaponCarrier } from "@/engine/queries/WeaponCarrier/isWeaponCarrier";
import { IWeaponCarrier } from "@/engine/queries/WeaponCarrier/IWeaponCarrier";
import { isWeapon } from "@/engine/queries/Weapon/isWeapon";
import { IWeapon } from "@/engine/queries/Weapon/IWeapon";
import { Identifiable } from "@/engine/state/components/Identifiable";
import { IProjectileFactory } from "@/engine/systems/WeaponSystems/projectiles/IProjectileFactory";
import { rotate, add, angleToUnitVector, scale } from "@/engine/math/Vector2";
import { canFireSingleShot } from "@/engine/systems/WeaponSystems/AmmoBasedFireSystem/canFireSingleShot";
import { canFireAutomatic } from "@/engine/systems/WeaponSystems/AmmoBasedFireSystem/canFireAutomatic";

export class AmmoBasedFireSystem implements ISystem {
  constructor(private projectileFactory: IProjectileFactory) {}

  update(state: EngineState, eventBus: EventBus, dt: number): void {
    const carriers = state.entities.filter(isWeaponCarrier);
    const weapons = state.entities.filter(isWeapon);

    this.tickCooldowns(weapons, dt);

    for (const carrier of carriers) {
      const weapon = this.findMountedWeapon(weapons, carrier.id);
      if (!weapon) continue;
      if (!this.shouldFire(carrier, weapon)) continue;
      this.fireWeapon(state, eventBus, carrier, weapon);
    }
  }

  private tickCooldowns(weapons: (Identifiable & IWeapon)[], dt: number): void {
    for (const w of weapons) {
      if (w.fireCooldown > 0) w.fireCooldown = Math.max(0, w.fireCooldown - dt);
    }
  }

  private shouldFire(carrier: IWeaponCarrier, weapon: Identifiable & IWeapon): boolean {
    if (weapon.fireCooldown > 0) return false;
    if (weapon.fireRate === null) return canFireSingleShot(carrier);
    return canFireAutomatic(carrier);
  }

  private findMountedWeapon(
    weapons: (Identifiable & IWeapon)[],
    carrierId: string
  ): (Identifiable & IWeapon) | undefined {
    return weapons.find(
      w => w.mountedOnId === carrierId && w.currentAmmo > 0
    );
  }

  private fireWeapon(
    state: EngineState,
    eventBus: EventBus,
    carrier: IWeaponCarrier,
    weapon: Identifiable & IWeapon
  ): void {
    const origin = add(
      carrier.position,
      rotate(weapon.relativePosition, carrier.orientation)
    );
    const { projectile, recoil } = this.projectileFactory.create(
      weapon.projectileType, origin, weapon.orientation, carrier.id, carrier.velocity, state.time.total
    );
    state.entities.push(projectile);
    if (recoil > 0) {
      const dir = angleToUnitVector(weapon.orientation);
      carrier.impulses.push({
        impulse: scale(dir, -recoil),
        localContactPoint: weapon.relativePosition,
      });
    }
    eventBus.emit({
      type: 'ProjectileFired',
      projectileType: weapon.projectileType,
      position: origin,
    });
    weapon.currentAmmo -= 1;
    if (weapon.fireRate !== null) {
      weapon.fireCooldown = 1 / weapon.fireRate;
    }
    if (weapon.currentAmmo < 1) {
      state.entities = state.entities.filter(e => e.id !== weapon.id);
      eventBus.emit({
      type: 'OutOfAmmo',
      position: origin,
      color: carrier.fillColor ?? '#ff8800',
      });
    }
    
  }
}
