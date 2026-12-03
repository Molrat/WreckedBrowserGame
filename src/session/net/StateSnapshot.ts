import type { Identifiable } from '@/engine/state/components/Identifiable';

// The host's simulation state, as sent to clients. A keyframe holds everything; otherwise only the
// entities that changed since the previous snapshot, the ids of removed ones, and every other field.
export type StateSnapshot = {
  keyframe: boolean;
  fields: Record<string, unknown>;
  entities: Identifiable[];
  removed: string[];
  events: unknown[];      // the game's events since the previous snapshot, for sounds and effects
};
