import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { IPositionable } from '@/engine/queries/Positionable/IPositionable';

export function isPositionable(e: Identifiable): e is IPositionable {
  return 'position' in e && 'orientation' in e;
}
