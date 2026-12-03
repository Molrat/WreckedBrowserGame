import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';
import { ownSeat } from '@/session/client/ownSeat';

// Any joined player on the host's screen can change the game settings in the lobby: d-pad up/down picks a setting,
// left/right changes it. (✕/A is taken: it joins a controller.)
export class LobbySettingsController implements IClientController {
  update(context: ClientContext): void {
    const { session, client, devices, settings } = context;
    if (session.phase === 'inGame' || settings.length === 0 || client.role === 'client') return;
    const count = settings.length;
    for (const pad of devices.pads) {
      if (!ownSeat(context, pad.id)) continue;
      const press = (button: 'dpadUp' | 'dpadDown' | 'dpadLeft' | 'dpadRight') => devices.pressed(pad.id, button);
      if (press('dpadUp')) client.lobbyCursor = (client.lobbyCursor + count - 1) % count;
      if (press('dpadDown')) client.lobbyCursor = (client.lobbyCursor + 1) % count;
      if (press('dpadUp') || press('dpadDown')) context.feedback('move');
      const step = press('dpadLeft') ? -1 : press('dpadRight') ? 1 : 0;
      if (step !== 0) {
        context.send({ type: 'changeSetting', key: settings[client.lobbyCursor % count].key, step });
        context.feedback('select');
      }
    }
  }
}
