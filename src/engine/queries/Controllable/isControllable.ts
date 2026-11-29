import { Identifiable } from "@/engine/state/components/Identifiable";
import { IControllable } from "@/engine/queries/Controllable/IControllable";

export function isControllable(e: Identifiable): e is Identifiable & IControllable {
  return 'controllerId' in e;
}
