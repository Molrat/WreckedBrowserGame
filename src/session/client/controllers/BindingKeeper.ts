import type { IClientController } from '@/session/client/IClientController';
import type { ClientContext } from '@/session/client/ClientContext';

// A join the authority never answered within this time was refused (e.g. the room was full).
const UNCONFIRMED_TIMEOUT_SECONDS = 5;

// Confirms device bindings once their seat exists, and drops bindings whose seat is gone or never came.
export class BindingKeeper implements IClientController {
  update(context: ClientContext, dt: number): void {
    const { client, session } = context;
    client.bindings = client.bindings.filter(binding => {
      const seatExists = session.seats.some(s => s.seatId === binding.seatId);
      if (seatExists) binding.confirmed = true;
      else binding.ageSeconds += dt;
      return seatExists || (!binding.confirmed && binding.ageSeconds < UNCONFIRMED_TIMEOUT_SECONDS);
    });
  }
}
