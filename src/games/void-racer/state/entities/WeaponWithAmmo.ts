import { Weapon } from "@/engine/state/entities/Weapon";
import { SpawnPlatformTracked } from "@/games/void-racer/state/components/SpawnPlatformTracked";

// A weapon spawned on a platform; removed again when its platform disappears.
export type WeaponWithAmmo = Weapon & SpawnPlatformTracked;
