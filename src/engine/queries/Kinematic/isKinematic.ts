import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { IKinematic } from '@/engine/queries/Kinematic/IKinematic';

export function isKinematic(e: Identifiable): e is IKinematic {
  return 'kinematic' in e && 'position' in e && 'velocity' in e && 'angularVelocity' in e;
}
