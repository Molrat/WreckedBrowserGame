import type { GameState } from '@/games/hex-guard/state/GameState';
import type { DifficultyTuning } from '@/games/hex-guard/state/DifficultyTuning';
import { withSimulationContext } from '@/engine/core/withSimulationContext';
import { CoreFactory } from '@/games/hex-guard/state/entities/Factories/CoreFactory';

export class StateInitializer {
  // A match without players: just the core. The seed picks this match's random sequence.
  static createInitialGameState(difficulty: DifficultyTuning, seed: number = Math.floor(Math.random() * 2 ** 31)): GameState {
    const state: GameState = {
      entities: [],
      deadEntities: [],
      phase: 'waiting',
      waves: { wave: 0, toSpawn: 0, spawnTimer: 0, nextWaveIn: null, wavesSurvived: 0 },
      difficulty,
      time: { total: 0 },
      seatInputs: [],
      rngState: seed,
      nextEntityId: 0,
      input: { gamePads: [], keyPressed: false },
      camera: { position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, width: 52, height: 52, widthVelocity: 0, heightVelocity: 0 },
      aspectRatio: 1,
    };
    // createState runs outside the simulation, so take the core's id from the state's own counter here.
    withSimulationContext(state, () => state.entities.push(CoreFactory.create()));
    return state;
  }
}
