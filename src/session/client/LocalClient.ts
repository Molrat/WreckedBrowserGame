import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';
import { BindingKeeper } from '@/session/client/controllers/BindingKeeper';
import { DeviceWatcher } from '@/session/client/controllers/DeviceWatcher';
import { LobbyController } from '@/session/client/controllers/LobbyController';
import { LobbySettingsController } from '@/session/client/controllers/LobbySettingsController';
import { InGameJoinController } from '@/session/client/controllers/InGameJoinController';
import { PauseController } from '@/session/client/controllers/PauseController';
import { ScoreboardController } from '@/session/client/controllers/ScoreboardController';

// Runs every session menu controller of this client once per frame, in a fixed order.
export class LocalClient {
  private readonly controllers: IClientController[] = [
    new BindingKeeper(),
    new DeviceWatcher(),
    new LobbyController(),
    new LobbySettingsController(),
    new InGameJoinController(),
    new PauseController(),
    new ScoreboardController(),
  ];

  update(context: ClientContext, dt: number): void {
    for (const controller of this.controllers) controller.update(context, dt);
  }
}
