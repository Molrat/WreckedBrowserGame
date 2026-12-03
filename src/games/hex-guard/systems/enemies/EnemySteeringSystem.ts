import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import { isEnemy } from '@/games/hex-guard/queries/Enemy/isEnemy';
import { isCore } from '@/games/hex-guard/queries/Core/isCore';
import { normalize, subtract } from '@/engine/math/Vector2';

// Points every enemy straight at the core at its own speed. MovementSystem moves it.
export class EnemySteeringSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    const core = state.entities.find(isCore);
    if (!core) return;
    for (const enemy of state.entities.filter(isEnemy)) {
      const direction = normalize(subtract(core.position, enemy.position));
      enemy.velocity.x = direction.x * enemy.seekSpeed;
      enemy.velocity.y = direction.y * enemy.seekSpeed;
    }
  }
}
