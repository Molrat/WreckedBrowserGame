import { ISystem } from "@/game/systems/ISystem";
import { GameState } from "@/game/state/GameState";
import { EventBus } from "@/game/events/EventBus";
import { isWeaponCarrier } from "@/game/queries/WeaponCarrier/isWeaponCarrier";
import { IWeaponCarrier } from "@/game/queries/WeaponCarrier/IWeaponCarrier";
import { isWeapon } from "@/game/queries/Weapon/isWeapon";
import { IWeapon } from "@/game/queries/Weapon/IWeapon";
import { Identifiable } from "@/game/state/components/Identifiable";
import { add, rotate } from "@/math/Vector2";

export class WeaponDropSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== null) return;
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
    state: GameState,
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
