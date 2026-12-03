import type { ClientContext } from '@/session/client/ClientContext';

// Asks for a new seat fed by this device.
export function joinWithDevice(context: ClientContext, deviceId: string): void {
  const { client } = context;
  const seatId = `${client.clientId}-${client.nextSeatNumber}`;
  client.nextSeatNumber += 1;
  client.bindings.push({ deviceId, seatId, confirmed: false, ageSeconds: 0 });
  context.send({ type: 'join', seatId, clientId: client.clientId });
  context.feedback('join');
}
