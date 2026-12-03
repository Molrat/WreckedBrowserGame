import { GameState } from "@/games/void-racer/state/GameState";

export class StateInitializer {
  // The seed picks this game's random sequence; it is chosen here, outside the simulation.
  static createInitialGameState(seed: number = Math.floor(Math.random() * 2 ** 31)): GameState {
    return {
      entities: [],
      deadEntities: [],
      ui: {
        openMenu: 'intro',
        previousMenuBeforeDisconnect: null,
        startMenu:{
          playerConnections: Array.from({ length: 4 }, () => ({ status: 'notJoined', seatId: null })),
        },
        settingsMenu: {
          selectedIndex: 0,
        },
        currentRound: 1,
        maxPoints:24,
        highestPlatformWithSpawnedWeapon: 0,
        highestPlatformWithCarouselDecision: 0,
        countdown: null,
        roundWon: null,
      },
      settings: {
        carouselEnabled: false,
      },
      time: { total: 0 },
      seatInputs: [],
      rngState: seed,
      nextEntityId: 0,
      input: {
        gamePads: [],
        keyPressed: false,
      },
      camera: { position: { x: 0, y: 0 }, velocity: { x: 0, y: 0 }, width: 10, height: 5, widthVelocity: 0, heightVelocity: 0 },
      aspectRatio: 1,
    };
  }
}