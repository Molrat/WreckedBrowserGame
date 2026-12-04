import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { LocalSessionOptions } from '@/session/runtime/LocalSessionOptions';
import type { RemoteClientParts } from '@/session/runtime/RemoteClientParts';
import type { SessionLoop } from '@/session/runtime/SessionLoop';
import { SessionHost } from '@/session/host/SessionHost';
import { ONLINE_HOST_OPTIONS } from '@/session/host/SessionHostOptions';
import { restoreUnsyncedFields } from '@/session/net/restoreUnsyncedFields';
import { createHostLoop } from '@/session/runtime/createHostLoop';

// Host migration: the host left and the relay chose this client. Its copies of the session and the game
// become the authority, the previous host's seats are held as disconnected, and the page starts simulating.
export function promoteToHost<S extends EngineState, E extends AnyEvent>(
  client: RemoteClientParts<S, E>, previousHostClientId: string, options: LocalSessionOptions,
): SessionLoop<S, E> {
  const { definition, game, session, state, clientState } = client;
  restoreUnsyncedFields(state);
  const host = new SessionHost(definition, game, ONLINE_HOST_OPTIONS, { session, state });
  for (const seat of session.seats.filter(s => s.clientId === previousHostClientId)) {
    host.apply({ type: 'disconnect', seatId: seat.seatId });
  }
  clientState.role = 'host';
  return createHostLoop({
    definition, game, host, clientState,
    client: client.client, devices: client.devices, relay: client.relay, roomCode: client.roomCode,
  }, options);
}
