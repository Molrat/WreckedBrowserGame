import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Positionable } from '@/engine/state/components/Positionable';
import type { CameraTarget } from '@/engine/state/components/CameraTarget';
import type { Vector2 } from '@/engine/math/Vector2';

export interface ICameraTarget extends Identifiable, Positionable, CameraTarget {
  velocity: Vector2;
}
