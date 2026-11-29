import { Identifiable } from "@/engine/state/components/Identifiable";
import { IWeapon } from "@/engine/queries/Weapon/IWeapon";

export function isWeapon(
  e: Identifiable
): e is Identifiable & IWeapon {
  return (
    'mountedOnId' in e &&
    'relativePosition' in e &&
    'currentAmmo' in e &&
    'projectileType' in e &&
    'shape' in e &&
    'position' in e
  );
}
