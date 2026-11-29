import { Identifiable } from "@/engine/state/components/Identifiable";
import { ITargetable } from "@/engine/queries/Targetable/ITargetable";

export function isTargetable(e: Identifiable): e is ITargetable {
  return 'targetable' in e && 'position' in e && 'velocity' in e;
}
