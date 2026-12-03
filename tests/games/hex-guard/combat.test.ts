import { describe, it, expect } from 'vitest';
import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EnemyKind } from '@/games/hex-guard/config/EnemyKind';
import type { Vector2 } from '@/engine/math/Vector2';
import { withSimulationContext } from '@/engine/core/withSimulationContext';
import { EnemyFactory } from '@/games/hex-guard/state/entities/Factories/EnemyFactory';
import { BulletFactory } from '@/games/hex-guard/state/entities/Factories/BulletFactory';
import { ENEMY_KINDS } from '@/games/hex-guard/config/enemyKinds';
import { isBullet } from '@/games/hex-guard/queries/Bullet/isBullet';
import { createGame, startMatch, step, press, ships, enemies, core } from './hexGuardTestKit';

function placeEnemy(state: GameState, kind: EnemyKind, position: Vector2) {
  const enemy = withSimulationContext(state, () => EnemyFactory.create(kind, position, state.difficulty));
  state.entities.push(enemy);
  return enemy;
}

// A match with one player and no more enemies on their way, so each test controls what is on the field.
function quietMatch() {
  const game = createGame();
  const state = startMatch(game, ['a']);
  state.waves.toSpawn = 0;
  return { game, state };
}

describe('Hex Guard combat', () => {
  it('an enemy that reaches the core damages it and disappears', () => {
    const { game, state } = quietMatch();
    const before = core(state).health;
    placeEnemy(state, 'square', { x: 3.5, y: 0 });
    step(game, state);
    expect(enemies(state)).toHaveLength(0);
    expect(core(state).health).toBe(before - ENEMY_KINDS.square.coreDamage);
  });

  it('enemies drift toward the core', () => {
    const { game, state } = quietMatch();
    const enemy = placeEnemy(state, 'triangle', { x: 20, y: 0 });
    step(game, state, 30);
    expect(enemy.position.x).toBeLessThan(20);
    expect(Math.abs(enemy.position.y)).toBeLessThan(1e-9);
  });

  it('a hit that finishes an enemy removes it and credits the shooter', () => {
    const { game, state } = quietMatch();
    const ship = ships(state)[0];
    placeEnemy(state, 'triangle', { x: 10, y: 10 });
    state.entities.push(withSimulationContext(state, () => BulletFactory.create(ship.id, { x: 10, y: 10 }, { x: 1, y: 0 }, '#fff')));
    step(game, state);
    expect(enemies(state)).toHaveLength(0);
    expect(state.entities.filter(isBullet)).toHaveLength(0);
    expect(ship.kills).toBe(1);
  });

  it('a hit on a tougher enemy only damages it', () => {
    const { game, state } = quietMatch();
    const ship = ships(state)[0];
    const square = placeEnemy(state, 'square', { x: 10, y: 10 });
    state.entities.push(withSimulationContext(state, () => BulletFactory.create(ship.id, { x: 10, y: 10 }, { x: 1, y: 0 }, '#fff')));
    step(game, state);
    expect(enemies(state)).toEqual([square]);
    expect(square.health).toBe(ENEMY_KINDS.square.health - 1);
    expect(ship.kills).toBe(0);
  });

  it('a ship aiming with the right stick shoots down an enemy in its line of fire', () => {
    const { game, state } = quietMatch();
    const ship = ships(state)[0];
    const direction = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
    placeEnemy(state, 'triangle', { x: ship.position.x + direction.x * 8, y: ship.position.y + direction.y * 8 });
    press(state, 'a', { rightStick: direction });
    step(game, state, 60);
    expect(enemies(state)).toHaveLength(0);
    expect(ship.kills).toBe(1);
  });
});
