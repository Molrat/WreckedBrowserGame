import type { RoomInfo } from '@/protocol/relay/RoomInfo';
import type { GameEntry } from '@/app/games/GameEntry';
import { createCard } from '@/app/screens/createCard';

// One card per open room, linking to join it.
export function renderRoomList(list: HTMLElement, rooms: RoomInfo[], games: readonly GameEntry[]): void {
  list.replaceChildren(...rooms.map(room => {
    const color = games.find(g => g.id === room.gameId)?.color ?? '#ff00ff';
    const where = room.phase === 'playing' ? 'playing now' : 'in the lobby';
    const description = `Hosted by ${room.hostName} · ${room.players}/${room.maxPlayers} players · ${where}`;
    return createCard(room.gameTitle, description, `JOIN ${room.code} ▶`, `#/join/${room.gameId}/${room.code}`, color);
  }));
}
