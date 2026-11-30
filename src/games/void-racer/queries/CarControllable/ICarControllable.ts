import { withCarControls } from "@/games/void-racer/state/components/car/WithCarControls";
import { Vector2 } from "@/engine/math/Vector2";

export interface ICarControllable extends withCarControls{
  velocity: Vector2;
};