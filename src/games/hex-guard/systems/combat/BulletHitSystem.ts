import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import type { IBullet } from '@/games/hex-guard/queries/Bullet/IBullet';
import type { IEnemy } from '@/games/hex-guard/queries/Enemy/IEnemy';
import { isBullet } from '@/games/hex-guard/queries/Bullet/isBullet';
import { isEnemy } from '@/games/hex-guard/queries/Enemy/isEnemy';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { circlesTouch } from '@/games/hex-guard/math/circlesTouch';

// A bullet that touches an enemy is used up and damages it. The shot that finishes an enemy removes it
// and gives its shooter the kill (if the shooter is still in the match).
export class BulletHitSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, _dt: number): void {
    const enemies = state.entities.filter(isEnemy);
    const ships = state.entities.filter(isShip);
    const removed: string[] = [];
    for (const bullet of state.entities.filter(isBullet)) {
      const target = enemies.find(enemy => enemy.health > 0 && this.touches(bullet, enemy));
      if (!target) continue;
      removed.push(bullet.id);
      target.health -= bullet.shotDamage;
      if (target.health > 0) continue;
      removed.push(target.id);
      const shooter = ships.find(ship => ship.id === bullet.shooterId);
      if (shooter) shooter.kills += 1;
      eventBus.emit({
        type: 'EnemyDestroyed', position: { ...target.position },
        color: target.borderColor ?? '#ffffff', radius: target.hitRadius,
      });
    }
    if (removed.length > 0) state.entities = state.entities.filter(e => !removed.includes(e.id));
  }

  private touches(bullet: IBullet, enemy: IEnemy): boolean {
    return circlesTouch(bullet.position, bullet.hitRadius, enemy.position, enemy.hitRadius);
  }
}
