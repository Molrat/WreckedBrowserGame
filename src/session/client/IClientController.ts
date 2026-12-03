import type { ClientContext } from '@/session/client/ClientContext';

// One piece of the session's menu logic on a client, run once per frame.
export interface IClientController {
  update(context: ClientContext, dt: number): void;
}
