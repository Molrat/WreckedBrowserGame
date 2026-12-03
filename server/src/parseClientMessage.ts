import type { RelayClientMessage } from '../../src/protocol/relay/RelayClientMessage';

const TYPES = ['hello', 'watchRooms', 'createRoom', 'updateRoom', 'joinRoom', 'toHost', 'toClients'];

// Reads one message from a browser. Anything that isn't a known message type is ignored (null).
export function parseClientMessage(raw: string): RelayClientMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof value !== 'object' || value === null || !('type' in value)) return null;
  return TYPES.includes(String(value.type)) ? (value as RelayClientMessage) : null;
}
