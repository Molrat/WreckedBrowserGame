import type { RoomAnnouncement } from '@/protocol/relay/RoomAnnouncement';
import type { SessionState } from '@/session/state/SessionState';

// The public description of an online host's room, for the room list.
export function announceRoom(gameId: string, gameTitle: string, maxPlayers: number, hostName: string, session: SessionState): RoomAnnouncement {
  return {
    gameId,
    gameTitle,
    hostName,
    phase: session.phase === 'inGame' ? 'playing' : 'lobby',
    players: session.seats.length,
    maxPlayers,
  };
}
