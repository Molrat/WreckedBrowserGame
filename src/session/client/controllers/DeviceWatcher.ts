import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';

// Notices a seat's device going away and coming back. In the lobby a lost device simply leaves;
// in a match its seat is held as disconnected.
export class DeviceWatcher implements IClientController {
  update(context: ClientContext): void {
    const { client, session, devices } = context;
    for (const binding of client.bindings.filter(b => b.confirmed)) {
      const seat = session.seats.find(s => s.seatId === binding.seatId);
      if (!seat) continue;
      const present = !!devices.find(binding.deviceId);
      if (!present && session.phase !== 'inGame') {
        context.send({ type: 'leave', seatId: seat.seatId });
        client.bindings = client.bindings.filter(b => b !== binding);
      } else if (!present && seat.status !== 'disconnected') {
        context.send({ type: 'disconnect', seatId: seat.seatId });
      } else if (present && seat.status === 'disconnected') {
        context.send({ type: 'reconnect', seatId: seat.seatId });
      }
    }
  }
}
