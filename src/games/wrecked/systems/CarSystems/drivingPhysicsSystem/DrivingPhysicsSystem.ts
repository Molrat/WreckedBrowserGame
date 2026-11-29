import { EventBus } from "@/games/wrecked/events/EventBus";
import { isWithCarPhysics } from "@/games/wrecked/queries/WithCarPhysics/isWithCarPhysics";
import { IDrivingPhysicsComputer } from "@/games/wrecked/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/IDrivingPhysicsComputer";
import { ISystem } from "@/games/wrecked/systems/ISystem";
import type { GameState } from "@/games/wrecked/state/GameState";

export class DrivingPhysicsSystem implements ISystem{
  constructor(private physics: IDrivingPhysicsComputer){}

  update(state: GameState, eventBus: EventBus, dt: number)
  {
    const cars = state.entities.filter(isWithCarPhysics);
    cars.forEach(car => {
      const updatedCar = this.physics.compute(car, dt);
      Object.assign(car, updatedCar);
    });
  };
}
