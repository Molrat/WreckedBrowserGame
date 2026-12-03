import type { Peer } from './Peer';
import type { Room } from './Room';
import type { RoomAnnouncement } from '../../src/protocol/relay/RoomAnnouncement';
import type { RoomInfo } from '../../src/protocol/relay/RoomInfo';
import { createRoomCode } from './createRoomCode';

// The open rooms, by code.
export class RoomRegistry {
  private readonly rooms = new Map<string, Room>();

  create(host: Peer, announcement: RoomAnnouncement): Room {
    const code = createRoomCode(c => this.rooms.has(c));
    const room: Room = { code, host, clients: new Map(), announcement };
    this.rooms.set(code, room);
    host.roomCode = code;
    return room;
  }

  find(code: string | null): Room | undefined {
    return code ? this.rooms.get(code.toUpperCase()) : undefined;
  }

  close(room: Room): void {
    this.rooms.delete(room.code);
  }

  list(): RoomInfo[] {
    return [...this.rooms.values()].map(room => ({ ...room.announcement, code: room.code }));
  }
}
