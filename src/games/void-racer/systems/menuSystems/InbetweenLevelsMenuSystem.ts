import type { GameState } from '@/games/void-racer/state/GameState';
import type { ISystem } from '@/games/void-racer/systems/ISystem';
import type { EventBus } from '@/games/void-racer/events/EventBus';
import { justPressed } from '@/engine/state/input/gamepadButtons';
import { allConnected } from '@/engine/utils/allConnected';
import { isPlayer } from '@/games/void-racer/queries/Player/isPlayer';
import { isPlatform } from '@/games/void-racer/queries/Platform/isPlatform';
import { generateInitialPlatforms } from '@/games/void-racer/systems/platformSystems/PlatformChainGenerator';
import { isWeapon } from '@/engine/queries/Weapon/isWeapon';
import { isDamagingPhysical } from '@/engine/queries/DamagingPhysical/isDamagingPhysical';
import { subtract, vectorToAngle } from '@/engine/math/Vector2';

export class InbetweenLevelsMenuSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.ui.openMenu !== 'inbetweenLevels') return;
    const players = state.entities.filter(isPlayer);

    // Toggle ready state when triangle is pressed
    for (const player of players) {
      if (justPressed(player.currentGamepad, player.previousGamepad, 'triangle')) {
        player.readyForNextRound = !player.readyForNextRound;
        _eventBus.emit({ type: 'PlayerReadyForNextRound' });

      }
    }

    const allPlayersReady = allConnected(state, players, p => p.readyForNextRound);

    if (!allPlayersReady) return;

    const newPlatforms = generateInitialPlatforms();
    const firstPlatform = newPlatforms[0];
    const secondPlatform = newPlatforms[1];
    const initialDirection = vectorToAngle(subtract(secondPlatform.position, firstPlatform.position));
    for (const entity of state.entities) {
      if (!isPlayer(entity)) continue;
      entity.position.x = firstPlatform.position.x;
      entity.position.y = firstPlatform.position.y;
      entity.velocity.x = 0;
      entity.velocity.y = 0;
      entity.angularVelocity = 0;
      entity.orientation = initialDirection;
      entity.throttle = 0;
      entity.brake = 0;
      entity.handBrake = 0;
      entity.health = entity.maxHealth;
      entity.placement = 0;
      entity.readyForNextRound = false;
    }

    for (let i = state.entities.length - 1; i >= 0; i--) {
      if (isPlatform(state.entities[i]) || 
          isWeapon(state.entities[i]) || 
          isDamagingPhysical(state.entities[i])
      ) {
        state.entities.splice(i, 1);
      }
    }
    
    state.entities.push(...newPlatforms);
    state.ui.openMenu = null;
    state.ui.currentRound++;
    state.ui.highestPlatformWithSpawnedWeapon = 0;
    state.camera.position = { x: 0, y: 0 };
  }
}
