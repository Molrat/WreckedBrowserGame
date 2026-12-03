import type { Route } from '@/app/router/Route';

// '#/local' → local, '#/play/void-racer' → play void-racer, '#/join/void-racer/ABCD' → join room ABCD,
// anything unknown → home.
export function parseRoute(hash: string): Route {
  const [screen, gameId, code] = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (screen === 'local') return { kind: 'local' };
  if (screen === 'online') return { kind: 'online' };
  if (screen === 'play' && gameId) return { kind: 'play', gameId };
  if (screen === 'host' && gameId) return { kind: 'host', gameId };
  if (screen === 'join' && gameId && code) return { kind: 'join', gameId, code: code.toUpperCase() };
  return { kind: 'home' };
}
