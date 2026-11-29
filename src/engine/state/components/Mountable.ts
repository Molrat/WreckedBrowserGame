import { Vector2 } from "@/engine/math/Vector2";

export type Mountable = {
  mountedOnId: string | null;
  relativePosition: Vector2;
  relativeOrientation: number;
};
