import type { Peer } from './Peer';
import type { RelayContext } from './RelayContext';
import { send } from './send';
import { promoteNewHost } from './promoteNewHost';

// Takes a peer out of its room. A host leaving hands the room to its longest-connected client,
// or closes it when nobody else is in it.
export function leaveRoom(context: RelayContext, peer: Peer): void {
  const room = context.rooms.find(peer.roomCode);
  peer.roomCode = null;
  if (!room) return;
  if (room.host === peer) {
    if (room.clients.size > 0) promoteNewHost(room);
    else context.rooms.close(room);
    context.broadcastRooms();
  } else if (room.clients.get(peer.clientId) === peer) {
    room.clients.delete(peer.clientId);
    send(room.host, { type: 'peerLeft', clientId: peer.clientId });
  }
}
