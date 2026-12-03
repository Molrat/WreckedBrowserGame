import type { GameEntry } from '@/app/games/GameEntry';
import { createGameStarter } from '@/session/runtime/createGameStarter';

// Every game on Polygoniac. Adding a game = one entry here.
export const GAME_REGISTRY: readonly GameEntry[] = [
  {
    id: 'void-racer',
    title: 'Void Racer',
    description: 'Car combat on floating platforms. Grab weapons, boost, and push your friends into the void.',
    color: '#00ffff',
    load: async () => createGameStarter((await import('@/games/void-racer/voidRacerDefinition')).voidRacerDefinition),
  },
  {
    id: 'hex-guard',
    title: 'Hex Guard',
    description: 'Co-op twin-stick defence. Guard the hexagon core against ever bigger waves of polygons.',
    color: '#ff00ff',
    start: async options => {
      const { hexGuardDefinition } = await import('@/games/hex-guard/hexGuardDefinition');
      return startLocalSession(hexGuardDefinition, options);
    },
  },
];
