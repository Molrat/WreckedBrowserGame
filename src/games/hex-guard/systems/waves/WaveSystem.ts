import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import { isEnemy } from '@/games/hex-guard/queries/Enemy/isEnemy';
import { random } from '@/engine/utils/random';
import { angleToUnitVector, scale } from '@/engine/math/Vector2';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { WAVE } from '@/games/hex-guard/config/waveConstants';
import { EnemyFactory } from '@/games/hex-guard/state/entities/Factories/EnemyFactory';
import { pickEnemyKind } from '@/games/hex-guard/systems/waves/pickEnemyKind';
import { spawnInterval } from '@/games/hex-guard/systems/waves/spawnInterval';
import { startWave } from '@/games/hex-guard/systems/waves/startWave';

// Spawns the current wave's enemies one by one on the ring outside the arena. Once they are all gone,
// waits a moment and starts the next wave.
export class WaveSystem implements ISystem {
  update(state: GameState, eventBus: EventBus, dt: number): void {
    const waves = state.waves;
    if (waves.toSpawn > 0) {
      this.spawnWhenDue(state, dt);
      return;
    }
    if (state.entities.some(isEnemy)) return;
    if (waves.nextWaveIn === null) {
      waves.nextWaveIn = WAVE.pauseBetweenWaves;
      return;
    }
    waves.nextWaveIn -= dt;
    if (waves.nextWaveIn > 0) return;
    startWave(state, waves.wave + 1);
    eventBus.emit({ type: 'WaveStarted', wave: waves.wave });
  }

  private spawnWhenDue(state: GameState, dt: number): void {
    const waves = state.waves;
    waves.spawnTimer -= dt;
    if (waves.spawnTimer > 0) return;
    waves.spawnTimer = spawnInterval(waves.wave);
    waves.toSpawn -= 1;
    const position = scale(angleToUnitVector(random() * 2 * Math.PI), ARENA.spawnRadius);
    state.entities.push(EnemyFactory.create(pickEnemyKind(waves.wave), position, state.difficulty));
  }
}
