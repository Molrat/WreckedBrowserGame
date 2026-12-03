import type { RoomAnnouncement } from './RoomAnnouncement';

// Everything a browser can send to the relay. A host creates a room and talks to its clients;
// a client joins one and talks to its host. The relay never looks inside a payload.
export type RelayClientMessage =
  | { type: 'hello'; clientId: string; name: string }
  | { type: 'watchRooms' }
  | { type: 'createRoom'; room: RoomAnnouncement }
  | { type: 'updateRoom'; room: RoomAnnouncement }
  | { type: 'joinRoom'; code: string }
  | { type: 'toHost'; payload: unknown }
  | { type: 'toClients'; payload: unknown; clientId?: string };
