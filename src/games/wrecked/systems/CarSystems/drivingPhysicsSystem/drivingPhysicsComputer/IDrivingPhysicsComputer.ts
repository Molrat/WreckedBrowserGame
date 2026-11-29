import { ICarState } from "@/games/wrecked/queries/WithCarPhysics/ICarState";

export interface IDrivingPhysicsComputer{
  compute : (car: ICarState, deltaT: number) => Partial<ICarState>;
}
