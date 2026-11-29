import { Vector2 } from "@/engine/math/Vector2";
import { IWheelForceParams } from "@/games/wrecked/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/IWheelForceParams";

export interface ILocalWheelForceComputer {
  compute(params: IWheelForceParams): Vector2;
}
