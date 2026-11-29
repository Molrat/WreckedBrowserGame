import { Weapon } from "@/game/state/entities/Weapon";
import { SpawnPlatformTracked } from "@/game/state/components/SpawnPlatformTracked";

// A weapon spawned on a platform; removed again when its platform disappears.
export type WeaponWithAmmo = Weapon & SpawnPlatformTracked;
