import { ICarState } from "@/games/void-racer/queries/WithCarPhysics/ICarState";

export interface IDrivingPhysicsComputer{
  compute : (car: ICarState, deltaT: number) => Partial<ICarState>;
}
