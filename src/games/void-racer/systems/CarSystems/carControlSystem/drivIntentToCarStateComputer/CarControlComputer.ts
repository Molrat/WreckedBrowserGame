import { IWithCarControls } from "@/games/void-racer/systems/CarSystems/carControlSystem/IWithCarControls";

import { IBrakeControl } from "@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/brakeControl/IBrakeControl";
import { IHandbrakeControl } from "@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/handbrakeControl/IHandbrakeControl";
import { ISteeringControl } from "@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/steeringControl/ISteeringControl";
import { IThrottleControl } from "@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/throttleControl/IThrottleControl";
import { ICarControlComputer } from "@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/ICarControlComputer";


export class CarControlComputer implements ICarControlComputer{

  constructor(
  private brakeControl: IBrakeControl, 
  private throttleControl: IThrottleControl,
  private handbrakeControl: IHandbrakeControl,
  private steeringControl: ISteeringControl) {}

  compute(current: IWithCarControls, intent: IWithCarControls, deltaT: number) : IWithCarControls{
    return {
      throttle: this.throttleControl.compute(intent.throttle, current.throttle, deltaT),
      brake: this.brakeControl.compute(intent.brake, current.brake, deltaT),
      handBrake: this.handbrakeControl.compute(intent.handBrake, current.handBrake, deltaT),
      steeringWheelAngle: this.steeringControl.compute(intent.steeringWheelAngle, current.steeringWheelAngle, deltaT)
    };
  }
}