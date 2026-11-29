import { Vector2 } from "@/engine/math/Vector2";

export type Positionable = {
  position: Vector2;
  orientation: number; // radians
};