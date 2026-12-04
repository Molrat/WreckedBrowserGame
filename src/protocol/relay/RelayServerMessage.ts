import type { RoomInfo } from './RoomInfo';

// Everything the relay sends to a browser.
export type RelayServerMessage =
  | { type: 'rooms'; rooms: RoomInfo[] }
  | { type: 'roomCreated'; code: string }
  | { type: 'roomJoined'; code: string; hostClientId: string }
  | { type: 'roomError'; reason: string }
  | { type: 'peerJoined'; clientId: string; name: string }
  | { type: 'peerLeft'; clientId: string }
  | { type: 'fromClient'; clientId: string; payload: unknown }
  | { type: 'fromHost'; payload: unknown }
  | { type: 'hostChanged'; hostClientId: string; previousHostClientId: string };   // the host left; hostClientId took over
