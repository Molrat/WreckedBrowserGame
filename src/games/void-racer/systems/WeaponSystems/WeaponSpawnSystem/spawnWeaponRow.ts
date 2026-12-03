import { random } from '@/engine/utils/random';
import { GameState } from "@/games/void-racer/state/GameState";
import { Vector2 } from "@/engine/math/Vector2";
import { WeaponWithAmmo } from "@/games/void-racer/state/entities/WeaponWithAmmo";
import { createLaserCannon } from "@/games/void-racer/state/entities/Factories/WeaponFactories/LaserCannonFactory";
import { createMachineGun } from "@/games/void-racer/state/entities/Factories/WeaponFactories/MachineGunFactory";
import { createMineDropper } from "@/games/void-racer/state/entities/Factories/WeaponFactories/MineDropperFactory";
import { createMissileLauncher } from "@/games/void-racer/state/entities/Factories/WeaponFactories/MissileLauncherFactory";
import { createCannon } from "@/games/void-racer/state/entities/Factories/WeaponFactories/CannonFactory";
import { createBooster } from "@/games/void-racer/state/entities/Factories/WeaponFactories/BoosterFactory";
import { WEAPON_COUNT } from "@/games/void-racer/config/weaponConstants";
import { PLATFORM_SIZE } from "@/games/void-racer/config/platformConstants";

type WeaponCreator = (pos: Vector2, spawnPlatformIndex: number) => WeaponWithAmmo;
const WEAPON_CREATORS: WeaponCreator[] = [createLaserCannon, createMachineGun, createMineDropper, createMissileLauncher, createCannon, createBooster];


export function spawnWeaponRow(
  state: GameState,
  center: Vector2,
  direction: Vector2,
  spawnPlatformIndex: number
): void {
  const weaponSpacing = PLATFORM_SIZE * 0.6 / WEAPON_COUNT;
  const totalLength = weaponSpacing * (WEAPON_COUNT - 1);
  const startOffset = -totalLength / 2;
  for (let j = 0; j < WEAPON_COUNT; j++) {
    const t = startOffset + j * weaponSpacing;
    const pos = {
      x: center.x + direction.x * t,
      y: center.y + direction.y * t,
    };
    const create = WEAPON_CREATORS[Math.floor(random() * WEAPON_CREATORS.length)];
    state.entities.push(create(pos, spawnPlatformIndex));
  }
}
