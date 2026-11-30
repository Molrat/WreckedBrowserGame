import { IHandbrakeIntent } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/handbrakeIntent/IHandbrakeIntent";
import { IHandbrakeIntentConfig } from "@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/handbrakeIntent/IHandbrakeIntentConfig";
import { Vector2 } from "@/engine/math/Vector2";

export class HandBrakeIntent implements IHandbrakeIntent {

  constructor(private config: IHandbrakeIntentConfig) {}

  compute( inputValue: number, velocity: Vector2): number {
    let x = inputValue <= this.config.deadZone
      ? 0
      : (inputValue - this.config.deadZone) / (1 - this.config.deadZone);

    return Math.pow(x, this.config.responseCurve);
  }
}
