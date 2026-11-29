import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Positionable } from '@/engine/state/components/Positionable';
import type { Kinematic } from '@/engine/state/components/Kinematic';

export interface IKinematic extends Identifiable, Positionable, Kinematic {}
