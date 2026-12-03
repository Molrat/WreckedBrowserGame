import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { IShip } from '@/games/hex-guard/queries/Ship/IShip';

export function isShip(e: Identifiable): e is IShip {
  return 'shape' in e && 'velocity' in e && 'seatId' in e && 'hitRadius' in e
    && 'gunCooldown' in e && 'kills' in e && 'resultsAcknowledged' in e;
}
