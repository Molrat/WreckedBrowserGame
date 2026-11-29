import { Vector2 } from "@/engine/math/Vector2";

export interface IDriveIntentSubService{
  compute: (
    inputValue: number,      // 0..1
    velocity: Vector2            // m/s
  ) => number;
}