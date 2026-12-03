import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';

// The scoreboard shows while any local player holds Select (Share / View).
export class ScoreboardController implements IClientController {
  update(context: ClientContext): void {
    const { session, client, devices } = context;
    client.scoreboardVisible = session.phase === 'inGame'
      && client.bindings.some(b => devices.held(b.deviceId, 'select'));
  }
}
