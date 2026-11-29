import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isMountablePhysical } from "@/game/queries/MountablePhysical/isMountablePhysical";
import { isWeaponCarrier } from "@/game/queries/WeaponCarrier/isWeaponCarrier";
import { IWeaponCarrier } from "@/game/queries/WeaponCarrier/IWeaponCarrier";
import { IMountablePhysical } from "@/game/queries/MountablePhysical/IMountablePhysical";
import { Identifiable } from "@/game/state/components/Identifiable";
import { detectPolygonCollision } from "@/math/collision/detectPolygonCollision";
import { transformPolygonToWorld } from "@/math/collision/transformPolygon";

export class WeaponPickupSystem implements ISystem {
  constructor(private maxWeaponsPerCarrier: number) {}

  update(state: EngineState, _eventBus: EventBus, _dt: number): void {
    const weapons = state.entities.filter(isMountablePhysical);
    const carriers = state.entities.filter(isWeaponCarrier);
    const groundWeapons = weapons.filter(w => w.mountedOnId === null);

    for (const carrier of carriers) {
      if (this.carrierIsFull(weapons, carrier.id)) continue;
      this.tryPickup(_eventBus, groundWeapons, carrier);
    }
  }

  private carrierIsFull(
    weapons: (Identifiable & IMountablePhysical)[],
    carrierId: string
  ): boolean {
    return weapons.filter(w => w.mountedOnId === carrierId).length >= this.maxWeaponsPerCarrier;
  }

  private tryPickup(
    eventBus: EventBus,
    groundWeapons: (Identifiable & IMountablePhysical)[],
    carrier: IWeaponCarrier
  ): void {
    const carrierPoly = transformPolygonToWorld(
      carrier.shape, carrier.position, carrier.orientation
    );
    for (const weapon of groundWeapons) {
      const weaponPoly = transformPolygonToWorld(
        weapon.shape, weapon.position, weapon.orientation
      );
      if (detectPolygonCollision(carrierPoly, weaponPoly)) {
        weapon.mountedOnId = carrier.id;
        eventBus.emit({
          type: 'WeaponPickup',
          position: { x: weapon.position.x, y: weapon.position.y },
        });
        return;
      }
    }
  }
}
