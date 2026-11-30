import { Identifiable } from "@/engine/state/components/Identifiable";
import { IWeapon } from "@/engine/queries/Weapon/IWeapon";
import { isWeapon } from "@/engine/queries/Weapon/isWeapon";
import { SpawnPlatformTracked } from "@/games/void-racer/state/components/SpawnPlatformTracked";

export function isSpawnedWeapon(e: Identifiable): e is Identifiable & IWeapon & SpawnPlatformTracked {
  return isWeapon(e) && 'spawnPlatformIndex' in e;
}
