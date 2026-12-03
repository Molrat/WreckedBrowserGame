import type { ClientContext } from '@/session/client/ClientContext';
import type { Seat } from '@/session/state/Seat';

// The seat a local device feeds, if it has one.
export function ownSeat(context: ClientContext, deviceId: string): Seat | undefined {
  const binding = context.client.bindings.find(b => b.deviceId === deviceId);
  return binding && context.session.seats.find(s => s.seatId === binding.seatId);
}
