import { Identifiable } from "@/engine/state/components/Identifiable";
import { ICollidable } from "@/engine/queries/Collidable/ICollidable";

export function isCollidable(e: Identifiable): e is Identifiable & ICollidable {
  return 'solid' in e && 'shape' in e && 'position' in e;
}
