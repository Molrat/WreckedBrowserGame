import { EventBus } from "@/games/void-racer/events/EventBus";
import { isWithCarPhysics } from "@/games/void-racer/queries/WithCarPhysics/isWithCarPhysics";
import { IDrivingPhysicsComputer } from "@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/IDrivingPhysicsComputer";
import { ISystem } from "@/games/void-racer/systems/ISystem";
import type { GameState } from "@/games/void-racer/state/GameState";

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
