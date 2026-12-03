import type { GameEntry } from '@/app/games/GameEntry';
import { startLocalSession } from '@/session/runtime/startLocalSession';

// Every game on Polygoniac. Adding a game = one entry here.
export const GAME_REGISTRY: readonly GameEntry[] = [
  {
    id: 'void-racer',
    title: 'Void Racer',
    description: 'Car combat on floating platforms. Grab weapons, boost, and push your friends into the void.',
    color: '#00ffff',
    start: async options => {
      const { voidRacerDefinition } = await import('@/games/void-racer/voidRacerDefinition');
      return startLocalSession(voidRacerDefinition, options);
    },
  },
];
