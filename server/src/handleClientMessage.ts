import type { Peer } from './Peer';
import type { RelayContext } from './RelayContext';
import type { RelayClientMessage } from '../../src/protocol/relay/RelayClientMessage';
import { send } from './send';
import { sanitizeAnnouncement } from './sanitizeAnnouncement';
import { leaveRoom } from './leaveRoom';

// Carries out one message from a browser. Messages that don't fit the peer's role are ignored.
export function handleClientMessage(context: RelayContext, peer: Peer, message: RelayClientMessage): void {
  const room = context.rooms.find(peer.roomCode);
  switch (message.type) {
    case 'hello':
      peer.clientId = String(message.clientId).slice(0, 64);
      peer.name = String(message.name).slice(0, 24);
      return;
    case 'watchRooms':
      peer.watchingRooms = true;
      send(peer, { type: 'rooms', rooms: context.rooms.list() });
      return;
    case 'createRoom': {
      if (!peer.clientId) return send(peer, { type: 'roomError', reason: 'Say hello first.' });
      leaveRoom(context, peer);
      const created = context.rooms.create(peer, sanitizeAnnouncement(message.room));
      send(peer, { type: 'roomCreated', code: created.code });
      return context.broadcastRooms();
    }
    case 'updateRoom':
      if (room?.host !== peer) return;
      room.announcement = sanitizeAnnouncement(message.room);
      return context.broadcastRooms();
    case 'joinRoom': {
      const target = context.rooms.find(String(message.code));
      if (!peer.clientId) return send(peer, { type: 'roomError', reason: 'Say hello first.' });
      if (!target) return send(peer, { type: 'roomError', reason: 'There is no open room with that code.' });
      leaveRoom(context, peer);
      target.clients.get(peer.clientId)?.socket.close();
      target.clients.set(peer.clientId, peer);
      peer.roomCode = target.code;
      send(peer, { type: 'roomJoined', code: target.code, hostClientId: target.host.clientId });
      return send(target.host, { type: 'peerJoined', clientId: peer.clientId, name: peer.name });
    }
    case 'toHost':
      if (room && room.host !== peer) send(room.host, { type: 'fromClient', clientId: peer.clientId, payload: message.payload });
      return;
    case 'toClients':
      if (room?.host !== peer) return;
      for (const client of room.clients.values()) {
        if (!message.clientId || client.clientId === message.clientId) send(client, { type: 'fromHost', payload: message.payload });
      }
      return;
  }
}
