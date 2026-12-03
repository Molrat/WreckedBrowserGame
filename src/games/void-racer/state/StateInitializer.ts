import { GameState } from "@/games/void-racer/state/GameState";

export class StateInitializer {
  // The seed picks this match's random sequence; it is chosen here, outside the simulation.
  static createInitialGameState(carouselEnabled = false, seed: number = Math.floor(Math.random() * 2 ** 31)): GameState {
    return {
      entities: [],
      deadEntities: [],
      ui: {
        openMenu: 'lobby',
        wasMenuOpen: true,
        menuJustClosed: false,
        currentRound: 1,
        maxPoints: 24,
        highestPlatformWithSpawnedWeapon: 0,
        highestPlatformWithCarouselDecision: 0,
        countdown: null,
        roundWon: null,
        removedSeatIds: [],
        matchFinished: false,
      },
      settings: { carouselEnabled },
      time: { total: 0 },
      seatInputs: [],
      rngState: seed,
      nextEntityId: 0,
      input: { gamePads: [], keyPressed: false },
      camera: { position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, width: 10, height: 5, widthVelocity: 0, heightVelocity: 0 },
      aspectRatio: 1,
    };
  }
}
