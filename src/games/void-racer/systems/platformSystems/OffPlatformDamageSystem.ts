import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';
import { isPlatform } from '@/games/void-racer/queries/Platform/isPlatform';
import { isPointOnAnyPlatform } from '@/games/void-racer/systems/platformSystems/isPointOnAnyPlatform';
import { getWheelWorldPositions } from '@/games/void-racer/systems/platformSystems/getWheelWorldPositions';

const DAMAGE_PER_SECOND = 100000; // Instant death when off platform

export class OffPlatformDamageSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, dt: number): void {
    if (state.ui.openMenu !== null) return;

    const platforms = state.entities.filter(isPlatform);
    if (platforms.length === 0) return;
    const platPositions = platforms.map(p => p.position);

    for (const entity of state.entities) {
      if (!isPlayer(entity)) continue;
      if (entity.health <= 0) continue;

      const wheels = getWheelWorldPositions(
        entity.position, entity.orientation,
        entity.lengthToFrontAxle, entity.lengthToRearAxle, entity.trackHalfWidth
      );
      const wheelsOff = wheels.filter(w => !isPointOnAnyPlatform(w, platPositions)).length;
      const centerOff = !isPointOnAnyPlatform(entity.position, platPositions);

      if (wheelsOff >= 2 && centerOff) {
        entity.health = Math.max(0, entity.health - DAMAGE_PER_SECOND * dt);
      }
    }
  }
}
