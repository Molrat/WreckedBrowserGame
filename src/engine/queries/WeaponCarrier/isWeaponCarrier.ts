import { Identifiable } from "@/engine/state/components/Identifiable";
import { IWeaponCarrier } from "@/engine/queries/WeaponCarrier/IWeaponCarrier";

export function isWeaponCarrier(e: Identifiable): e is IWeaponCarrier {
  return 'firePressed' in e && 'shape' in e && 'position' in e && 'velocity' in e && 'impulses' in e;
}
