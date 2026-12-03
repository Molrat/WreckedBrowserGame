import type { RoomAnnouncement } from '../../src/protocol/relay/RoomAnnouncement';

const text = (value: unknown, max: number) => String(value ?? '').slice(0, max);
const count = (value: unknown) => Math.max(0, Math.min(64, Math.floor(Number(value) || 0)));

// Keeps a host's room description to the expected fields and sizes; it is shown to everyone.
export function sanitizeAnnouncement(room: RoomAnnouncement): RoomAnnouncement {
  return {
    gameId: text(room.gameId, 40),
    gameTitle: text(room.gameTitle, 40),
    hostName: text(room.hostName, 24) || 'Someone',
    phase: room.phase === 'playing' ? 'playing' : 'lobby',
    players: count(room.players),
    maxPlayers: count(room.maxPlayers),
  };
}
