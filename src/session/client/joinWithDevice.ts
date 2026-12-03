import type { ClientContext } from '@/session/client/ClientContext';

// Asks for a new seat fed by this device. Online, seats are named after the player's nickname.
export function joinWithDevice(context: ClientContext, deviceId: string): void {
  const { client } = context;
  const seatId = `${client.clientId}-${client.nextSeatNumber}`;
  client.nextSeatNumber += 1;
  const sameClient = context.session.seats.filter(s => s.clientId === client.clientId).length;
  const name = client.playerName ? `${client.playerName}${sameClient > 0 ? ` ${sameClient + 1}` : ''}` : undefined;
  client.bindings.push({ deviceId, seatId, confirmed: false, ageSeconds: 0 });
  context.send({ type: 'join', seatId, clientId: client.clientId, name });
  context.feedback('join');
}
