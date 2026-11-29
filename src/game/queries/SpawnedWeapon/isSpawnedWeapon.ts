import { Identifiable } from "@/game/state/components/Identifiable";
import { IWeapon } from "@/game/queries/Weapon/IWeapon";
import { isWeapon } from "@/game/queries/Weapon/isWeapon";
import { SpawnPlatformTracked } from "@/game/state/components/SpawnPlatformTracked";

export function isSpawnedWeapon(e: Identifiable): e is Identifiable & IWeapon & SpawnPlatformTracked {
  return isWeapon(e) && 'spawnPlatformIndex' in e;
}
