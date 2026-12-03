import type { RoomInfo } from '@/protocol/relay/RoomInfo';
import { RelayConnection } from '@/session/net/RelayConnection';
import { onlineOptions } from '@/app/online/onlineOptions';

// Keeps the list of open rooms up to date while the Online screen is open.
export class RoomWatcher {
  private connection: RelayConnection | null = null;
  private generation = 0;
  rooms: RoomInfo[] = [];

  constructor(private readonly onChange: (rooms: RoomInfo[] | null) => void) {}

  // onChange(null) means the relay can't be reached.
  async start(): Promise<void> {
    this.stop();
    const generation = this.generation;
    try {
      const connection = await RelayConnection.open(onlineOptions().relayUrl);
      if (generation !== this.generation) return connection.close();   // the screen closed meanwhile
      this.connection = connection;
      connection.onMessage(message => {
        if (message.type !== 'rooms') return;
        this.rooms = message.rooms;
        this.onChange(message.rooms);
      });
      connection.onClose(() => this.onChange(null));
      connection.send({ type: 'watchRooms' });
    } catch {
      if (generation === this.generation) this.onChange(null);
    }
  }

  stop(): void {
    this.generation += 1;
    this.connection?.close();
    this.connection = null;
  }
}
