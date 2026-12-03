import type { Peer } from './Peer';
import type { RelayContext } from './RelayContext';
import { send } from './send';

// Takes a peer out of its room. A host leaving closes the room for everyone in it.
export function leaveRoom(context: RelayContext, peer: Peer): void {
  const room = context.rooms.find(peer.roomCode);
  peer.roomCode = null;
  if (!room) return;
  if (room.host === peer) {
    for (const client of room.clients.values()) {
      client.roomCode = null;
      send(client, { type: 'roomClosed' });
    }
    context.rooms.close(room);
    context.broadcastRooms();
  } else if (room.clients.get(peer.clientId) === peer) {
    room.clients.delete(peer.clientId);
    send(room.host, { type: 'peerLeft', clientId: peer.clientId });
  }
}
