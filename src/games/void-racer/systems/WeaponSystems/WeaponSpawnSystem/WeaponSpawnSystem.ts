import { ISystem } from "@/games/void-racer/systems/ISystem";
import { GameState } from "@/games/void-racer/state/GameState";
import { EventBus } from "@/games/void-racer/events/EventBus";
import { isPlatform } from "@/games/void-racer/queries/Platform/isPlatform";
import { IPlatform } from "@/games/void-racer/queries/Platform/IPlatform";
import { isSpawnedWeapon } from "@/games/void-racer/queries/SpawnedWeapon/isSpawnedWeapon";
import { getWeaponRowDirection } from "@/games/void-racer/systems/WeaponSystems/WeaponSpawnSystem/getWeaponRowDirection";
import { spawnWeaponRow } from "@/games/void-racer/systems/WeaponSystems/WeaponSpawnSystem/spawnWeaponRow";
import { NR_OF_PLATFORMS_BETWEEN_WEAPON_SPAWNS } from "@/games/void-racer/config/weaponConstants";

export class WeaponSpawnSystem implements ISystem {
  
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== null) return;

    const platforms = state.entities.filter(isPlatform);
    this.spawnNewWeapons(state, platforms);
    this.destroyOrphanedWeapons(state, platforms);
  }

  private spawnNewWeapons(state: GameState, platforms: IPlatform[]): void {
    const highestSpawnedIndex = state.ui.highestPlatformWithSpawnedWeapon || 0;
    const candidates = platforms
      .filter(p => p.platformIndex > highestSpawnedIndex && p.platformIndex % NR_OF_PLATFORMS_BETWEEN_WEAPON_SPAWNS === 0)
      .sort((a, b) => a.platformIndex - b.platformIndex);

    for (const trigger of candidates) {
      const idx = trigger.platformIndex;
      const prev = platforms.find(p => p.platformIndex === idx - 1);
      const next = platforms.find(p => p.platformIndex === idx + 1);
      if (!prev || !next) continue;

      const dir = getWeaponRowDirection(prev.position, trigger.position, next.position);
      spawnWeaponRow(state, trigger.position, dir, idx);
      state.ui.highestPlatformWithSpawnedWeapon = idx;
    }
  }

  private destroyOrphanedWeapons(state: GameState, platforms: IPlatform[]): void {
    const platformIndices = new Set(platforms.map(p => p.platformIndex));
    state.entities = state.entities.filter(e => {
      if (!isSpawnedWeapon(e)) return true;
      if (e.mountedOnId !== null) return true;
      return platformIndices.has(e.spawnPlatformIndex);
    });
  }
}
