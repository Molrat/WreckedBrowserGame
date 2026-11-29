import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isMountablePhysical } from "@/engine/queries/MountablePhysical/isMountablePhysical";
import { IMountablePhysical } from "@/engine/queries/MountablePhysical/IMountablePhysical";
import { rotate, add } from "@/engine/math/Vector2";
import { Identifiable } from "@/engine/state/components/Identifiable";
import { Positionable } from "@/engine/state/components/Positionable";

export class WeaponMountSyncSystem implements ISystem {
  update(state: EngineState, _eventBus: EventBus, _dt: number): void {
    const weapons = state.entities.filter(isMountablePhysical);
    for (const weapon of weapons) {
      if (weapon.mountedOnId === null) continue;
      const owner = this.findOwner(state, weapon.mountedOnId);
      if (!owner) continue;
      this.syncPosition(weapon, owner);
    }
  }

  private findOwner(
    state: EngineState,
    parentId: string
  ): (Identifiable & Positionable) | undefined {
    return state.entities.find(
      (e): e is Identifiable & Positionable =>
        e.id === parentId && 'position' in e && 'orientation' in e
    );
  }

  private syncPosition(
    weapon: IMountablePhysical,
    owner: Positionable
  ): void {
    const worldOffset = rotate(weapon.relativePosition, owner.orientation);
    const worldPos = add(owner.position, worldOffset);
    weapon.position.x = worldPos.x;
    weapon.position.y = worldPos.y;
    weapon.orientation = owner.orientation + weapon.relativeOrientation;
  }
}
