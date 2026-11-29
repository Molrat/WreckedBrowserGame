import { Identifiable } from "@/game/state/components/Identifiable";
import { ITargetable } from "./ITargetable";

export function isTargetable(e: Identifiable): e is ITargetable {
  return 'targetable' in e && 'position' in e && 'velocity' in e;
}
