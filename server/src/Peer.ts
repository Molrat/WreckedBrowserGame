import type { WebSocket } from 'ws';

// One browser connected to the relay.
export type Peer = {
  socket: WebSocket;
  clientId: string;
  name: string;
  roomCode: string | null;      // the room it hosts or joined
  watchingRooms: boolean;
  alive: boolean;               // answered the last heartbeat
};
