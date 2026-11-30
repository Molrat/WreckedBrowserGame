import { IWithCarControls } from "@/games/void-racer/systems/CarSystems/carControlSystem/IWithCarControls";

export interface ICarControlComputer {
  compute: (current: IWithCarControls, intent: IWithCarControls, deltaT: number) => IWithCarControls;
}