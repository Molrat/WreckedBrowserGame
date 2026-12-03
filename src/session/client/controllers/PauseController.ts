import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';
import type { PauseMenuState } from '@/session/state/PauseMenuState';
import { PAUSE_MENU_ITEMS } from '@/session/client/pauseMenuItems';
import { ownSeat } from '@/session/client/ownSeat';
import { choosePauseMenuItem } from '@/session/client/choosePauseMenuItem';

// Start (Options / Menu) pauses. The player who paused drives the menu; ○/B or Start resumes.
export class PauseController implements IClientController {
  update(context: ClientContext): void {
    const { session, client } = context;
    if (session.phase !== 'inGame' || session.pausedBySeatId === null) {
      client.pauseMenu = null;
      if (session.phase === 'inGame') this.watchForPause(context);
      return;
    }
    if (client.pauseMenu?.seatId === session.pausedBySeatId) this.driveMenu(context, client.pauseMenu);
  }

  private watchForPause(context: ClientContext): void {
    for (const pad of context.devices.pads) {
      const seat = ownSeat(context, pad.id);
      if (seat?.status !== 'active' || !context.devices.pressed(pad.id, 'start')) continue;
      context.send({ type: 'pause', seatId: seat.seatId });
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
    const count = PAUSE_MENU_ITEMS.length;
    if (press('dpadUp')) menu.selectedIndex = (menu.selectedIndex + count - 1) % count;
    if (press('dpadDown')) menu.selectedIndex = (menu.selectedIndex + 1) % count;
    if (press('dpadUp') || press('dpadDown')) context.feedback('move');
    if (press('circle') || press('start')) choosePauseMenuItem(context, menu, 'Resume');
    else if (press('cross')) choosePauseMenuItem(context, menu, PAUSE_MENU_ITEMS[menu.selectedIndex]);
  }
}
