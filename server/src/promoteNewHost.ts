import type { Room } from './Room';
import { send } from './send';

// Makes the room's longest-connected client its host (clients keep their join order) and tells everyone.
// The new host carries on from its own copy of the game; the relay never sees game state.
export function promoteNewHost(room: Room): void {
  const previousHostClientId = room.host.clientId;
  const [first] = room.clients.values();
  room.clients.delete(first.clientId);
  room.host = first;
  room.announcement = { ...room.announcement, hostName: first.name };
  const message = { type: 'hostChanged', hostClientId: first.clientId, previousHostClientId } as const;
  send(first, message);
  for (const client of room.clients.values()) send(client, message);
}
