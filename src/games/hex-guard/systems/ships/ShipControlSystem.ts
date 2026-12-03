import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import type { IShip } from '@/games/hex-guard/queries/Ship/IShip';
import type { Vector2 } from '@/engine/math/Vector2';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { length, normalize, vectorToAngle } from '@/engine/math/Vector2';
import { SHIP } from '@/games/hex-guard/config/shipConstants';

// Left stick accelerates the ship (with drag, so it glides to a stop). The ship faces where the right
// stick aims, or else where the left stick points.
export class ShipControlSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, dt: number): void {
    for (const ship of state.entities.filter(isShip)) this.steer(ship, dt);
  }

  private steer(ship: IShip, dt: number): void {
    const move = ship.currentGamepad.leftStick;
    const aim = ship.currentGamepad.rightStick;
    const moving = length(move) > SHIP.deadZone;
    const thrust = moving ? this.clampToUnit(move) : { x: 0, y: 0 };
    const keep = Math.exp(-SHIP.drag * dt);
    ship.velocity.x = ship.velocity.x * keep + thrust.x * SHIP.acceleration * dt;
    ship.velocity.y = ship.velocity.y * keep + thrust.y * SHIP.acceleration * dt;
    if (length(aim) > SHIP.aimThreshold) ship.orientation = vectorToAngle(aim);
    else if (moving) ship.orientation = vectorToAngle(move);
  }

  private clampToUnit(stick: Vector2): Vector2 {
    return length(stick) > 1 ? normalize(stick) : stick;
  }
}
