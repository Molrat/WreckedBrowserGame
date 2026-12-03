import type { RoomInfo } from '@/protocol/relay/RoomInfo';
import type { GameEntry } from '@/app/games/GameEntry';
import { RoomWatcher } from '@/app/online/RoomWatcher';
import { renderRoomList } from '@/app/screens/renderRoomList';
import { renderGameCards } from '@/app/screens/renderGameCards';

export type OnlineElements = { rooms: HTMLElement; status: HTMLElement; host: HTMLElement; code: HTMLInputElement; join: HTMLElement };

// The Online screen: open rooms (live), a Host button per game, and joining by room code.
export class OnlineScreen {
  private readonly watcher = new RoomWatcher(rooms => this.render(rooms));

  constructor(private readonly elements: OnlineElements, private readonly games: readonly GameEntry[]) {
    renderGameCards(elements.host, games, '#/host/', 'HOST ▶');
    elements.join.addEventListener('click', () => this.joinByCode());
    elements.code.addEventListener('keydown', event => { if (event.key === 'Enter') this.joinByCode(); });
  }

  show(): void {
    this.elements.status.textContent = 'Looking for games…';
    void this.watcher.start();
  }

  hide(): void {
    this.watcher.stop();
  }

  private render(rooms: RoomInfo[] | null): void {
    const status = rooms === null ? "Can't reach the game server, so online play isn't available right now."
      : rooms.length === 0 ? 'No open games right now. Host one below!' : '';
    this.elements.status.textContent = status;
    renderRoomList(this.elements.rooms, rooms ?? [], this.games);
  }

  private joinByCode(): void {
    const code = this.elements.code.value.trim().toUpperCase();
    const room = this.watcher.rooms.find(r => r.code === code);
    if (room) window.location.hash = `#/join/${room.gameId}/${room.code}`;
    else this.elements.status.textContent = `There is no open room with code "${code}".`;
  }
}
