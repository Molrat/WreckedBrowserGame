import { Vector2 } from "@/engine/math/Vector2";

import { IControllable } from "@/engine/queries/Controllable/IControllable";
import { IWithCarControls } from "@/games/void-racer/systems/CarSystems/carControlSystem/IWithCarControls";
import { IDriveIntentComputer } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/IDriveIntentComputer";
import { IBrakeIntent } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/brakeIntent/IBrakeIntent";
import { IThrottleIntent } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/throttleIntent/IThrottleIntent";
import { IHandbrakeIntent } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/handbrakeIntent/IHandbrakeIntent";
import { ISteeringIntent } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/steeringIntent/ISteeringIntent";


export class DriveIntentComputer implements IDriveIntentComputer{

  constructor(
  private brakeIntentComputer: IBrakeIntent, 
  private throttleIntentComputer: IThrottleIntent,
  private handbrakeIntentComputer: IHandbrakeIntent,
  private steeringIntentComputer: ISteeringIntent) {}

  compute(controllableDrivable: (IControllable & {velocity: Vector2})) : IWithCarControls{
    return {
      throttle: this.throttleIntentComputer.compute(controllableDrivable.currentGamepad.rightTrigger, controllableDrivable.velocity),
      brake: this.brakeIntentComputer.compute(controllableDrivable.currentGamepad.leftTrigger, controllableDrivable.velocity),
      handBrake: this.handbrakeIntentComputer.compute(controllableDrivable.currentGamepad.circle ? 1 : 0, controllableDrivable.velocity),
      steeringWheelAngle: this.steeringIntentComputer.compute(controllableDrivable.currentGamepad.leftStick.x, controllableDrivable.velocity)
    }
  }
}
