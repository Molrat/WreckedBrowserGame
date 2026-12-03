import type { Route } from '@/app/router/Route';
import { parseRoute } from '@/app/router/parseRoute';

// Calls onRoute for the current address and again whenever it changes. Hash addresses work on any
// static host without server rules.
export function startRouter(onRoute: (route: Route) => void): void {
  window.addEventListener('hashchange', () => onRoute(parseRoute(window.location.hash)));
  onRoute(parseRoute(window.location.hash));
}
