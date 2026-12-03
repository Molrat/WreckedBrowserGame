import type { WebSocket, WebSocketServer } from 'ws';
import type { Peer } from './Peer';
import type { RelayContext } from './RelayContext';
import { RoomRegistry } from './RoomRegistry';
import { parseClientMessage } from './parseClientMessage';
import { handleClientMessage } from './handleClientMessage';
import { leaveRoom } from './leaveRoom';
import { send } from './send';

const HEARTBEAT_MS = 15000;

// Connects hosts and clients by room code and passes their messages along. It knows nothing about
// games: a room is a host, its clients and a short public description.
export class RelayServer {
  private readonly context: RelayContext;
  private readonly heartbeat: ReturnType<typeof setInterval>;

  constructor(private readonly server: WebSocketServer) {
    const peers = new Set<Peer>();
    this.context = {
      peers,
      rooms: new RoomRegistry(),
      broadcastRooms: () => {
        const rooms = this.context.rooms.list();
        for (const peer of peers) if (peer.watchingRooms) send(peer, { type: 'rooms', rooms });
      },
    };
    server.on('connection', socket => this.connect(socket));
    this.heartbeat = setInterval(() => this.checkAlive(), HEARTBEAT_MS);
  }

  close(): void {
    clearInterval(this.heartbeat);
    for (const peer of this.context.peers) peer.socket.terminate();
    this.server.close();
  }

  private connect(socket: WebSocket): void {
    const peer: Peer = { socket, clientId: '', name: '', roomCode: null, watchingRooms: false, alive: true };
    this.context.peers.add(peer);
    socket.on('pong', () => { peer.alive = true; });
    socket.on('message', data => {
      const message = parseClientMessage(data.toString());
      if (message) handleClientMessage(this.context, peer, message);
    });
    socket.on('close', () => {
      this.context.peers.delete(peer);
      leaveRoom(this.context, peer);
    });
  }

  // A connection that didn't answer the previous ping is dead (a closed laptop, a lost network).
  private checkAlive(): void {
    for (const peer of this.context.peers) {
      if (!peer.alive) { peer.socket.terminate(); continue; }
      peer.alive = false;
      peer.socket.ping();
    }
  }
}
