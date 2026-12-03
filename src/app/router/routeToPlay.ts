import type { Route } from '@/app/router/Route';
import type { PlayMode } from '@/app/screens/PlayMode';

// For a route that runs a game: which game, how, and where to go back to afterwards.
export function routeToPlay(route: Route): { gameId: string; mode: PlayMode; back: string } | null {
  if (route.kind === 'play') return { gameId: route.gameId, mode: { kind: 'local' }, back: '#/' };
  if (route.kind === 'host') return { gameId: route.gameId, mode: { kind: 'host' }, back: '#/online' };
  if (route.kind === 'join') return { gameId: route.gameId, mode: { kind: 'join', code: route.code }, back: '#/online' };
  return null;
}
