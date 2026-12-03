import type { Peer } from './Peer';
import type { RelayServerMessage } from '../../src/protocol/relay/RelayServerMessage';

export function send(peer: Peer, message: RelayServerMessage): void {
  if (peer.socket.readyState === peer.socket.OPEN) peer.socket.send(JSON.stringify(message));
}
