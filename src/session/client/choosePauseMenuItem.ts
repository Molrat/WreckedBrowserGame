import type { ClientContext } from '@/session/client/ClientContext';
import type { PauseMenuState } from '@/session/state/PauseMenuState';
import type { PauseMenuItem } from '@/session/client/PauseMenuItem';

// Carries out a pause menu choice for the seat that opened the menu.
export function choosePauseMenuItem(context: ClientContext, menu: PauseMenuState, item: PauseMenuItem): void {
  switch (item) {
    case 'Resume':
      context.send({ type: 'resume' });
      context.feedback('resume');
      return;
    case 'Controls':
      menu.showingControls = true;
      context.feedback('select');
      return;
    case 'Leave game':
      context.send({ type: 'leave', seatId: menu.seatId });
      context.client.bindings = context.client.bindings.filter(b => b.seatId !== menu.seatId);
      context.feedback('leave');
      return;
    case 'Back to lobby':
      context.send({ type: 'endMatch' });
      context.send({ type: 'resume' });
      context.feedback('select');
      return;
    case 'Exit to home':
      context.exitToHome();
      return;
  }
}
