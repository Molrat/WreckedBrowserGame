import type { Identifiable } from '@/game/state/components/Identifiable';
import type { IKinematic } from './IKinematic';

export function isKinematic(e: Identifiable): e is IKinematic {
  return 'kinematic' in e && 'position' in e && 'velocity' in e && 'angularVelocity' in e;
}
