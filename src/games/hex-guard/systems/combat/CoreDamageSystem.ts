import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import type { IEnemy } from '@/games/hex-guard/queries/Enemy/IEnemy';
import type { ICore } from '@/games/hex-guard/queries/Core/ICore';
import { isEnemy } from '@/games/hex-guard/queries/Enemy/isEnemy';
import { isCore } from '@/games/hex-guard/queries/Core/isCore';
import { circlesTouch } from '@/games/hex-guard/math/circlesTouch';

// An enemy that reaches the core damages it and disappears.
export class CoreDamageSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, _dt: number): void {
    const core = state.entities.find(isCore);
    if (!core) return;
    const arrived = state.entities.filter(isEnemy).filter(enemy => this.touches(enemy, core));
    if (arrived.length === 0) return;
    for (const enemy of arrived) {
      core.health = Math.max(0, core.health - enemy.coreDamage);
      eventBus.emit({ type: 'CoreHit', position: { ...enemy.position }, damage: enemy.coreDamage });
    }
    const ids = arrived.map(enemy => enemy.id);
    state.entities = state.entities.filter(e => !ids.includes(e.id));
  }

  private touches(enemy: IEnemy, core: ICore): boolean {
    return circlesTouch(enemy.position, enemy.hitRadius, core.position, core.hitRadius);
  }
}
