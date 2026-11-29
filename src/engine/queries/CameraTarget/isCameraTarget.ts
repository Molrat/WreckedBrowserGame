import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { ICameraTarget } from '@/engine/queries/CameraTarget/ICameraTarget';

export function isCameraTarget(e: Identifiable): e is ICameraTarget {
  return 'cameraTarget' in e && 'position' in e && 'orientation' in e && 'velocity' in e;
}
