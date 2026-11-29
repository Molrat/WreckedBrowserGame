import { Identifiable } from "@/game/state/components/Identifiable";
import { IWeaponCarrier } from "./IWeaponCarrier";

export function isWeaponCarrier(e: Identifiable): e is IWeaponCarrier {
  return 'firePressed' in e && 'shape' in e && 'position' in e && 'velocity' in e && 'impulses' in e;
}
