import { isCarControllable } from "@/games/void-racer/queries/CarControllable/isCarControllable";
import { EventBus } from "@/games/void-racer/events/EventBus";
import { GameState } from "@/games/void-racer/state/GameState";
import { ISystem } from "@/games/void-racer/systems/ISystem";
import { IDriveIntentComputer } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/IDriveIntentComputer";
import { ICarControlComputer } from "@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/ICarControlComputer";

export class CarControlSystem implements ISystem {
    private previousThrottle: Map<string, number> = new Map();

    constructor(private driveIntentComputer: IDriveIntentComputer, private carControlComputer: ICarControlComputer){}
    update(state: GameState, eventBus: EventBus, deltaTime: number): void {
        if (state.ui.countdown !== null) return;
        const drivableEntities = state.entities.filter(isCarControllable);
        for (const car of drivableEntities) {
          const driveIntent = this.driveIntentComputer.compute(car);
          const carControlState = this.carControlComputer.compute(car, driveIntent, deltaTime);
          const frontWheelAngle = -(carControlState.steeringWheelAngle / car.maxSteeringWheelAngle * car.maxSteeringAngle);
          car.frontWheelAngle = frontWheelAngle;
          
          const prevThrottle = this.previousThrottle.get(car.id) ?? 0;
          const newThrottle = carControlState.throttle;
          
          if (prevThrottle < 0.9 && newThrottle >= 0.9) {
            eventBus.emit({ type: 'EngineRevved', playerId: car.id });
          }
          
          this.previousThrottle.set(car.id, newThrottle);
          Object.assign(car, carControlState);
        }
    }
}