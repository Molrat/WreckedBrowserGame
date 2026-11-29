import type { Identifiable } from '@/game/state/components/Identifiable';
import type { Positionable } from '@/game/state/components/Positionable';
import type { Kinematic } from '@/game/state/components/Kinematic';

export interface IKinematic extends Identifiable, Positionable, Kinematic {}
