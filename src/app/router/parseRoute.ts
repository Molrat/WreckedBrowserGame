import type { Route } from '@/app/router/Route';

// '#/local' → local, '#/play/void-racer' → play void-racer, anything unknown → home.
export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'local') return { kind: 'local' };
  if (parts[0] === 'online') return { kind: 'online' };
  if (parts[0] === 'play' && parts[1]) return { kind: 'play', gameId: parts[1] };
  return { kind: 'home' };
}
