import type { SessionState } from '@/session/state/SessionState';
import type { StateSnapshot } from '@/session/net/StateSnapshot';
import type { SnapshotSeat } from '@/session/net/SnapshotSeat';

// What a host sends its clients, inside the relay's 'toClients' message.
export type HostToClient =
  | { type: 'session'; session: SessionState }
  | {
      type: 'snapshot';
      snapshot: StateSnapshot;
      inputAcks: Record<string, number>;   // per client: the seq of the last input the game used
      seats: SnapshotSeat[];               // every seat's input in use, for the clients' prediction
    };
