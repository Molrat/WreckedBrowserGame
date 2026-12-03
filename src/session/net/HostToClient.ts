import type { SessionState } from '@/session/state/SessionState';
import type { StateSnapshot } from '@/session/net/StateSnapshot';

// What a host sends its clients, inside the relay's 'toClients' message.
export type HostToClient =
  | { type: 'session'; session: SessionState }
  | { type: 'snapshot'; snapshot: StateSnapshot };
