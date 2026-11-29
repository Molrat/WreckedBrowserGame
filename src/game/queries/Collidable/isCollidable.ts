import { Identifiable } from "@/game/state/components/Identifiable";
import { ICollidable } from "./ICollidable";

export function isCollidable(e: Identifiable): e is Identifiable & ICollidable {
  return 'solid' in e && 'shape' in e && 'position' in e && 'velocity' in e && 'impulses' in e;
}
