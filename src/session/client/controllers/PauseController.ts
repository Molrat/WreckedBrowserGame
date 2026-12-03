import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';
import type { PauseMenuState } from '@/session/state/PauseMenuState';
import { pauseMenuItems } from '@/session/client/pauseMenuItems';
import { ownSeat } from '@/session/client/ownSeat';
import { choosePauseMenuItem } from '@/session/client/choosePauseMenuItem';

// Start (Options / Menu) opens the pause menu for that player; ○/B or Start closes it. Locally the
// game pauses for everyone; online the menu is personal and the game keeps running.
export class PauseController implements IClientController {
  update(context: ClientContext): void {
    const { session, client } = context;
    const local = client.role === 'local';
    if (session.phase !== 'inGame' || (local && session.pausedBySeatId === null)) client.pauseMenu = null;
    if (session.phase !== 'inGame') return;
    if (client.pauseMenu) this.driveMenu(context, client.pauseMenu);
    else if (!local || session.pausedBySeatId === null) this.watchForPause(context);
  }

  private watchForPause(context: ClientContext): void {
    for (const pad of context.devices.pads) {
      const seat = ownSeat(context, pad.id);
      if (seat?.status !== 'active' || !context.devices.pressed(pad.id, 'start')) continue;
      if (context.client.role === 'local') context.send({ type: 'pause', seatId: seat.seatId });
      context.client.pauseMenu = { seatId: seat.seatId, selectedIndex: 0, showingControls: false };
      context.feedback('pause');
      return;
    }
  }

  private driveMenu(context: ClientContext, menu: PauseMenuState): void {
    const binding = context.client.bindings.find(b => b.seatId === menu.seatId);
    if (!binding) return;
    const press = (button: 'dpadUp' | 'dpadDown' | 'cross' | 'circle' | 'start') => context.devices.pressed(binding.deviceId, button);
    if (menu.showingControls) {
      if (press('cross') || press('circle') || press('start')) menu.showingControls = false;
      return;
    }
    const items = pauseMenuItems(context.client.role);
    if (press('dpadUp')) menu.selectedIndex = (menu.selectedIndex + items.length - 1) % items.length;
    if (press('dpadDown')) menu.selectedIndex = (menu.selectedIndex + 1) % items.length;
    if (press('dpadUp') || press('dpadDown')) context.feedback('move');
    if (press('circle') || press('start')) choosePauseMenuItem(context, menu, 'Resume');
    else if (press('cross')) choosePauseMenuItem(context, menu, items[menu.selectedIndex]);
  }
}
