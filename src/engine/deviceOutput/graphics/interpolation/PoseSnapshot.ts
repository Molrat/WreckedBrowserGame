import type { Positionable } from '@/engine/state/components/Positionable';

// Where each positioned entity was at one moment, by entity id.
export type PoseSnapshot = Map<string, Positionable>;
