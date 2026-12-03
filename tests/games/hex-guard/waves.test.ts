import { describe, it, expect } from 'vitest';
import { waveSize } from '@/games/hex-guard/systems/waves/waveSize';
import { spawnInterval } from '@/games/hex-guard/systems/waves/spawnInterval';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { WAVE } from '@/games/hex-guard/config/waveConstants';
import { createGame, startMatch, step, enemies } from './hexGuardTestKit';

const normal = { enemySpeed: 1, waveSize: 1 };

describe('Hex Guard waves', () => {
  it('wave size grows with the wave number, the number of players and the difficulty', () => {
    expect(waveSize(2, 1, normal)).toBeGreaterThan(waveSize(1, 1, normal));
    expect(waveSize(1, 4, normal)).toBeGreaterThan(waveSize(1, 1, normal));
    expect(waveSize(3, 2, { enemySpeed: 1, waveSize: 1.3 })).toBeGreaterThan(waveSize(3, 2, normal));
  });

  it('startMatch begins wave 1 sized for the players in the match', () => {
    const game = createGame();
    const state = startMatch(game, ['a', 'b']);
    expect(state.phase).toBe('playing');
    expect(state.waves.wave).toBe(1);
    expect(state.waves.toSpawn).toBe(waveSize(1, 2, normal));
  });

  it('spawns the wave one by one on the ring outside the arena', () => {
    const game = createGame();
    const state = startMatch(game, ['a']);
    const size = state.waves.toSpawn;
    step(game, state);
    expect(enemies(state)).toHaveLength(1);
    const first = enemies(state)[0];
    expect(Math.hypot(first.position.x, first.position.y)).toBeGreaterThan(ARENA.arenaInradius);
    step(game, state, Math.ceil(spawnInterval(1) * 60) + 1);
    expect(enemies(state)).toHaveLength(2);
    expect(state.waves.toSpawn).toBe(size - 2);
  });

  it('starts the next wave a short pause after the last enemy is gone', () => {
    const game = createGame();
    const state = startMatch(game, ['a']);
    state.waves.toSpawn = 0;
    step(game, state);
    expect(state.waves.nextWaveIn).toBe(WAVE.pauseBetweenWaves);
    step(game, state, Math.ceil(WAVE.pauseBetweenWaves * 60) + 1);
    expect(state.waves.wave).toBe(2);
    expect(state.waves.toSpawn).toBe(waveSize(2, 1, normal));
  });

  it('does not start the next wave while enemies are left', () => {
    const game = createGame();
    const state = startMatch(game, ['a']);
    step(game, state);
    state.waves.toSpawn = 0;
    step(game, state, 60);
    expect(enemies(state).length).toBeGreaterThan(0);
    expect(state.waves.wave).toBe(1);
    expect(state.waves.nextWaveIn).toBeNull();
  });
});
