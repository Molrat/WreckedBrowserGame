import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { IBoostable } from '@/engine/queries/Boostable/IBoostable';

export function isBoostable(e: Identifiable): e is Identifiable & IBoostable {
  return 'impulses' in e && 'boostCooldown' in e && 'boostLeft' in e;
}
