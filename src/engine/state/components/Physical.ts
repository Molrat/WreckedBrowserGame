import { Vector2 } from "@/engine/math/Vector2";
import { Positionable } from "@/engine/state/components/Positionable";

// Generic Shape

export type Physical = Positionable & {
  shape: Vector2[];
  fillColor: string | null;
  borderColor: string | null;
  borderWidth: number | null;
  depth: number;  // rendering order: lower = drawn first (behind)
};
