import { IControllable } from "@/engine/queries/Controllable/IControllable";
import { IWithCarControls } from "@/games/void-racer/systems/CarSystems/carControlSystem/IWithCarControls";
import { Vector2 } from "@/engine/math/Vector2";

export interface IDriveIntentComputer {
  compute: (controllableDrivable: (IControllable & {velocity: Vector2})) => IWithCarControls;
}