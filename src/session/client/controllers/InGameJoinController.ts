import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';
import { joinWithDevice } from '@/session/client/joinWithDevice';

// During a match, ✕/A on a free controller first takes over a local seat that lost its controller,
// otherwise joins as a new player (who plays or spectates depending on the game).
export class InGameJoinController implements IClientController {
  update(context: ClientContext): void {
    const { session, client, devices } = context;
    if (session.phase !== 'inGame' || session.pausedBySeatId !== null) return;
    for (const pad of devices.pads) {
      if (client.bindings.some(b => b.deviceId === pad.id) || !devices.pressed(pad.id, 'cross')) continue;
      const orphan = client.bindings.find(b => {
        const seat = session.seats.find(s => s.seatId === b.seatId);
        return seat?.status === 'disconnected' && !devices.find(b.deviceId);
      });
      if (orphan) {
        orphan.deviceId = pad.id;
        context.send({ type: 'reconnect', seatId: orphan.seatId });
        context.feedback('join');
      } else {
        joinWithDevice(context, pad.id);
      }
    }
  }
}
