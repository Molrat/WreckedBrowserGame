import type { GameState } from '@/games/hex-guard/state/GameState';
import { isShip } from '@/games/hex-guard/queries/Ship/isShip';
import { waveSize } from '@/games/hex-guard/systems/waves/waveSize';

// Begins the given wave: its size depends on how many ships are in the match right now.
export function startWave(state: GameState, wave: number): void {
  const players = state.entities.filter(isShip).length;
  state.waves.wave = wave;
  state.waves.toSpawn = waveSize(wave, players, state.difficulty);
  state.waves.spawnTimer = 0;
  state.waves.nextWaveIn = null;
}
