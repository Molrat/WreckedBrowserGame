import type { Peer } from './Peer';
import type { RoomAnnouncement } from '../../src/protocol/relay/RoomAnnouncement';

export type Room = {
  code: string;
  host: Peer;
  clients: Map<string, Peer>;
  announcement: RoomAnnouncement;
};
