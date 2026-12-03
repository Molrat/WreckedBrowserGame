import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { Positionable } from '@/engine/state/components/Positionable';

export interface IPositionable extends Identifiable, Positionable {}
