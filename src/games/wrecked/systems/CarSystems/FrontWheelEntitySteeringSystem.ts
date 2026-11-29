import { ISystem } from '@/games/wrecked/systems/ISystem';
import { GameState } from '@/games/wrecked/state/GameState';
import { EventBus } from '@/games/wrecked/events/EventBus';
import { isFrontWheel } from '@/games/wrecked/queries/Mountable/isFrontWheel';
import { isWithCarPhysics } from '@/games/wrecked/queries/WithCarPhysics/isWithCarPhysics';

export class FrontWheelEntitySteeringSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== null) return;

    const frontWheels = state.entities.filter(isFrontWheel);
    const cars = state.entities.filter(isWithCarPhysics);

    for (const wheel of frontWheels) {
      if (wheel.mountedOnId === null) continue;
      const car = cars.find(c => c.id === wheel.mountedOnId);
      if (!car) continue;
      wheel.relativeOrientation = car.frontWheelAngle;
    }
  }
}
