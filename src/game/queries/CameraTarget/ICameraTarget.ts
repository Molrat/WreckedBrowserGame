import type { Identifiable } from '@/game/state/components/Identifiable';
import type { Positionable } from '@/game/state/components/Positionable';
import type { CameraTarget } from '@/game/state/components/CameraTarget';
import type { Vector2 } from '@/math/Vector2';

export interface ICameraTarget extends Identifiable, Positionable, CameraTarget {
  velocity: Vector2;
}
