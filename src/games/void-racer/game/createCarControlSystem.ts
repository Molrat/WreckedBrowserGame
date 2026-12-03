import { CarControlSystem } from '@/games/void-racer/systems/CarSystems/carControlSystem/CarControlSystem';
import { DriveIntentComputer } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/DriveIntentComputer';
import { CarControlComputer } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/CarControlComputer';
import { HandBrakeIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/handbrakeIntent/HandBrakeIntent';
import { BrakeIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/brakeIntent/BrakeIntent';
import { ThrottleIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/throttleIntent/ThrottleIntent';
import { SteeringIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/steeringIntent/SteeringIntent';
import { SteeringControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/steeringControl/SteeringControl';
import { ThrottleControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/throttleControl/ThrottleControl';
import { HandbrakeControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/handbrakeControl/HandBrakeControl';
import { BrakeControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/brakeControl/BrakeControl';
import { BRAKE_CONTROL, BRAKE_INTENT, HANDBRAKE_CONTROL, HANDBRAKE_INTENT, STEERING_CONTROL, STEERING_INTENT, THROTTLE_CONTROL, THROTTLE_INTENT } from '@/games/void-racer/config/carSteeringConstants';

// Turns each player's sticks and triggers into throttle, brake, handbrake and steering.
export function createCarControlSystem(): CarControlSystem {
  return new CarControlSystem(
    new DriveIntentComputer(
      new BrakeIntent(BRAKE_INTENT),
      new ThrottleIntent(THROTTLE_INTENT),
      new HandBrakeIntent(HANDBRAKE_INTENT),
      new SteeringIntent(STEERING_INTENT)),
    new CarControlComputer(
      new BrakeControl(BRAKE_CONTROL),
      new ThrottleControl(THROTTLE_CONTROL),
      new HandbrakeControl(HANDBRAKE_CONTROL),
      new SteeringControl(STEERING_CONTROL)),
  );
}
