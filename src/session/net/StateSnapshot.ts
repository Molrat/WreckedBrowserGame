import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { EntityPatch } from '@/session/net/EntityPatch';

// The host's simulation state, as sent to clients. A keyframe holds everything. Otherwise: the non-entity
// fields that changed, new entities whole, the changed fields of known entities, and the ids of removed ones.
export type StateSnapshot = {
  keyframe: boolean;
  fields: Record<string, unknown>;
  entities: Identifiable[];
  patches: EntityPatch[];
  removed: string[];
  events: unknown[];      // the game's events since the previous snapshot, for sounds and effects
};
