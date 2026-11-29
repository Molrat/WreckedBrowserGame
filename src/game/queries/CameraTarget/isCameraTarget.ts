import type { Identifiable } from '@/game/state/components/Identifiable';
import type { ICameraTarget } from './ICameraTarget';

export function isCameraTarget(e: Identifiable): e is ICameraTarget {
  return 'cameraTarget' in e && 'position' in e && 'orientation' in e && 'velocity' in e;
}
