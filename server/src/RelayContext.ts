import type { Peer } from './Peer';
import type { RoomRegistry } from './RoomRegistry';

// What the message handlers work with.
export type RelayContext = {
  peers: Set<Peer>;
  rooms: RoomRegistry;
  broadcastRooms(): void;
};
