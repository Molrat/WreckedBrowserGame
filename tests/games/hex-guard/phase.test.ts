import { describe, it, expect } from 'vitest';
import { withSimulationContext } from '@/engine/core/withSimulationContext';
import { EnemyFactory } from '@/games/hex-guard/state/entities/Factories/EnemyFactory';
import { createGame, startMatch, step, press, ships, core } from './hexGuardTestKit';

function destroyCore() {
  const game = createGame();
  const state = startMatch(game, ['a', 'b']);
  state.waves.toSpawn = 0;
  core(state).health = 1;
  state.entities.push(withSimulationContext(state, () => EnemyFactory.create('triangle', { x: 3.5, y: 0 }, state.difficulty)));
  step(game, state);
  return { game, state };
}

describe('Hex Guard phases', () => {
  it('is playing while the core lives', () => {
    const game = createGame();
    const state = startMatch(game, ['a']);
    step(game, state, 10);
    expect(game.getPhase(state)).toBe('playing');
  });

  it('is game over when the core reaches 0 health, with the waves survived', () => {
    const { game, state } = destroyCore();
    expect(core(state).health).toBe(0);
    expect(game.getPhase(state)).toBe('gameOver');
    expect(state.waves.wavesSurvived).toBe(0);
  });

  it('the world stands still on the results screen', () => {
    const { game, state } = destroyCore();
    press(state, 'a', { leftStick: { x: 1, y: 0 } });
    const before = { ...ships(state)[0].position };
    step(game, state, 10);
    expect(ships(state)[0].position).toEqual(before);
  });

  it('is finished once every player has pressed △/Y', () => {
    const { game, state } = destroyCore();
    press(state, 'a', { triangle: true });
    step(game, state);
    expect(ships(state)[0].resultsAcknowledged).toBe(true);
    expect(game.getPhase(state)).toBe('gameOver');
    press(state, 'b', { triangle: true });
    step(game, state);
    expect(game.getPhase(state)).toBe('finished');
  });

  it('a player who leaves the results screen is not waited for', () => {
    const { game, state } = destroyCore();
    press(state, 'a', { triangle: true });
    step(game, state);
    game.removeSeat(state, 'b');
    step(game, state);
    expect(game.getPhase(state)).toBe('finished');
  });
});
