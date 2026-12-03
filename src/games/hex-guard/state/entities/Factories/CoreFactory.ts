import type { Core } from '@/games/hex-guard/state/entities/Core';
import { nextId } from '@/engine/utils/id';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { regularPolygon } from '@/games/hex-guard/math/regularPolygon';

export class CoreFactory {
  // The hexagon at the centre of the world, at full health.
  static create(): Core {
    return {
      id: nextId(),
      name: 'Core',
      position: { x: 0, y: 0 },
      orientation: 0,
      shape: regularPolygon(6, ARENA.coreRadius),
      fillColor: 'rgba(0, 255, 255, 0.12)',
      borderColor: '#00ffff',
      borderWidth: 5,
      depth: 5,
      health: ARENA.coreMaxHealth,
      maxHealth: ARENA.coreMaxHealth,
      hitRadius: ARENA.coreRadius,
      hexCore: true,
    };
  }
}
