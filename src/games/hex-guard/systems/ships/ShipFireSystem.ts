import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import type { IShip } from '@/games/hex-guard/queries/Ship/IShip';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { add, angleToUnitVector, length, scale } from '@/engine/math/Vector2';
import { SHIP } from '@/games/hex-guard/config/shipConstants';
import { BulletFactory } from '@/games/hex-guard/state/entities/Factories/BulletFactory';

// Auto-fire from the nose while the right stick is pushed or R2 is held, one shot per cooldown.
export class ShipFireSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, dt: number): void {
    for (const ship of state.entities.filter(isShip)) {
      ship.gunCooldown = Math.max(0, ship.gunCooldown - dt);
      if (ship.gunCooldown > 0 || !this.wantsToFire(ship)) continue;
      const direction = angleToUnitVector(ship.orientation);
      const nose = add(ship.position, scale(direction, SHIP.length * 0.55));
      state.entities.push(BulletFactory.create(ship.id, nose, direction, ship.borderColor ?? '#ffffff'));
      ship.gunCooldown = SHIP.fireCooldown;
    }
  }

  private wantsToFire(ship: IShip): boolean {
    const pad = ship.currentGamepad;
    return length(pad.rightStick) > SHIP.aimThreshold || pad.r2 || pad.rightTrigger > SHIP.triggerThreshold;
  }
}
