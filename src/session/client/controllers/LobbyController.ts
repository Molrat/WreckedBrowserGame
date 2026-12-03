import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';
import { joinWithDevice } from '@/session/client/joinWithDevice';
import { ownSeat } from '@/session/client/ownSeat';

// Lobby buttons: ✕/A joins, △/Y toggles ready, ○/B leaves; ○/B on a controller without a seat
// goes back to the menu.
export class LobbyController implements IClientController {
  update(context: ClientContext): void {
    if (context.session.phase === 'inGame') return;
    const { devices, client } = context;
    for (const pad of devices.pads) {
      const seat = ownSeat(context, pad.id);
      if (!seat) {
        const pending = client.bindings.some(b => b.deviceId === pad.id);
        if (!pending && devices.pressed(pad.id, 'cross')) joinWithDevice(context, pad.id);
        else if (!pending && devices.pressed(pad.id, 'circle')) context.exitToHome();
        continue;
      }
      if (devices.pressed(pad.id, 'triangle')) {
        const ready = seat.status !== 'ready';
        context.send({ type: 'setReady', seatId: seat.seatId, ready });
        context.feedback(ready ? 'ready' : 'unready');
      } else if (devices.pressed(pad.id, 'circle')) {
        context.send({ type: 'leave', seatId: seat.seatId });
        client.bindings = client.bindings.filter(b => b.deviceId !== pad.id);
        context.feedback('leave');
      }
    }
  }
}
