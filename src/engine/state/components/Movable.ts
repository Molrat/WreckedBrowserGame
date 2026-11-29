import type { Vector2 } from '@/engine/math/Vector2';
import type { AppliedForce } from '@/engine/state/components/physics/AppliedForce';
import type { AppliedImpulse } from '@/engine/state/components/physics/AppliedImpulse';
import { Positionable } from '@/engine/state/components/Positionable';

export type Movable = Positionable & {
  velocity: Vector2;
  angularVelocity: number;
  mass: number;
  momentOfInertia: number;
  forces: AppliedForce[];
  impulses: AppliedImpulse[];
};
