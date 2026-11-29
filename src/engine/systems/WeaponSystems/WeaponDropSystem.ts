import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isWeaponCarrier } from "@/engine/queries/WeaponCarrier/isWeaponCarrier";
import { IWeaponCarrier } from "@/engine/queries/WeaponCarrier/IWeaponCarrier";
import { isWeapon } from "@/engine/queries/Weapon/isWeapon";
import { IWeapon } from "@/engine/queries/Weapon/IWeapon";
import { Identifiable } from "@/engine/state/components/Identifiable";
import { add, rotate } from "@/engine/math/Vector2";

export class WeaponDropSystem implements ISystem {
  update(state: EngineState, eventBus: EventBus, _dt: number): void {
    const carriers = state.entities.filter(isWeaponCarrier);
    const weapons = state.entities.filter(isWeapon);

    for (const carrier of carriers) {
      if (!carrier.dropPressed) continue;
      const mounted = weapons.find(w => w.mountedOnId === carrier.id);
      if (!mounted) continue;
      this.dropWeapon(state, eventBus, mounted, carrier);
    }
  }

  private dropWeapon(
    state: EngineState,
    eventBus: EventBus,
    weapon: Identifiable & IWeapon,
    carrier: IWeaponCarrier
  ): void {
      state.entities = state.entities.filter(e => e.id !== weapon.id);
      const origin = add(
            carrier.position,
            rotate(weapon.relativePosition, carrier.orientation)
          );
      eventBus.emit({
      type: 'OutOfAmmo',
      position: origin,
      color: carrier.fillColor ?? '#ff8800'
      });
  }
}
