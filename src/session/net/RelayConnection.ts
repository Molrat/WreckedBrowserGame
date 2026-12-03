import type { RelayClientMessage } from '@/protocol/relay/RelayClientMessage';
import type { RelayServerMessage } from '@/protocol/relay/RelayServerMessage';

const OPEN = 1;   // WebSocket.OPEN, without needing a global WebSocket (Node tests)

// A WebSocket to the relay that speaks the relay protocol.
export class RelayConnection {
  private readonly listeners: ((message: RelayServerMessage) => void)[] = [];
  private closeListener: () => void = () => {};

  private constructor(private readonly socket: WebSocket) {
    socket.addEventListener('message', event => {
      const message = JSON.parse(String(event.data)) as RelayServerMessage;
      for (const listener of [...this.listeners]) listener(message);
    });
    socket.addEventListener('close', () => this.closeListener());
  }

  static open(url: string, createSocket: (url: string) => WebSocket = u => new WebSocket(u)): Promise<RelayConnection> {
    const socket = createSocket(url);
    return new Promise((resolve, reject) => {
      socket.addEventListener('open', () => resolve(new RelayConnection(socket)), { once: true });
      socket.addEventListener('error', () => reject(new Error('Could not reach the game server.')), { once: true });
    });
  }

  send(message: RelayClientMessage): void {
    if (this.socket.readyState === OPEN) this.socket.send(JSON.stringify(message));
  }

  onMessage(listener: (message: RelayServerMessage) => void): () => void {
    this.listeners.push(listener);
    return () => { this.listeners.splice(this.listeners.indexOf(listener), 1); };
  }

  onClose(listener: () => void): void {
    this.closeListener = listener;
  }

  // Resolves with the first message the test accepts, or rejects on a room error.
  waitFor<T extends RelayServerMessage>(accept: (message: RelayServerMessage) => message is T): Promise<T> {
    return new Promise((resolve, reject) => {
      const stop = this.onMessage(message => {
        if (accept(message)) { stop(); resolve(message); }
        else if (message.type === 'roomError') { stop(); reject(new Error(message.reason)); }
      });
    });
  }

  close(): void {
    this.closeListener = () => {};
    this.socket.close();
  }
}
