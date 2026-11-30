import { WithCarState } from "@/games/void-racer/state/components/car/WithCarState";
import { Movable } from "@/engine/state/components/Movable";

export interface ICarState extends WithCarState, Movable {}