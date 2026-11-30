import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';
import { isPlatform } from '@/games/void-racer/queries/Platform/isPlatform';
import { generateInitialPlatforms } from '@/games/void-racer/systems/platformSystems/PlatformChainGenerator';
import { subtract, vectorToAngle } from '@/engine/math/Vector2';

export class RoundStartSystem implements ISystem {
  private wasMenuOpen = true;

  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    const isMenuOpen = state.ui.openMenu !== null;
    const menuJustClosed = this.wasMenuOpen && !isMenuOpen;
    this.wasMenuOpen = isMenuOpen;

    if (!menuJustClosed) return;

    const platforms = state.entities.filter(isPlatform);
    if (platforms.length === 0) {
      const newPlatforms = generateInitialPlatforms();
      const firstPlatform = newPlatforms[0];
      const secondPlatform = newPlatforms[1];
      const initialDirection = vectorToAngle(subtract(secondPlatform.position, firstPlatform.position));
      for (const entity of state.entities) {
        if (!isPlayer(entity)){
          continue;
        }
        entity.orientation = initialDirection;
        entity.position.x = firstPlatform.position.x;
        entity.position.y = firstPlatform.position.y;
        entity.velocity.x = 0;
        entity.velocity.y = 0;
        entity.health = entity.maxHealth;
        entity.placement = 0;
      }

      state.entities.push(...newPlatforms);
    }
  }
}
