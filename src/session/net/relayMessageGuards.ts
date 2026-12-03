import type { RelayServerMessage } from '@/protocol/relay/RelayServerMessage';

type Of<T extends RelayServerMessage['type']> = Extract<RelayServerMessage, { type: T }>;

export const isRoomCreated = (m: RelayServerMessage): m is Of<'roomCreated'> => m.type === 'roomCreated';
export const isRoomJoined = (m: RelayServerMessage): m is Of<'roomJoined'> => m.type === 'roomJoined';
