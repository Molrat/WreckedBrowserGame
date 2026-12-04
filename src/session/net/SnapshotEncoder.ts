import type { EngineState } from '@/engine/core/EngineState';
import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { StateSnapshot } from '@/session/net/StateSnapshot';
import type { EntityPatch } from '@/session/net/EntityPatch';
import { LOCAL_STATE_KEYS } from '@/engine/core/localStateKeys';
import { syncedCopy } from '@/session/net/syncedCopy';
import { diffFields } from '@/session/net/diffFields';

const SKIPPED_FIELDS: readonly string[] = [...LOCAL_STATE_KEYS, 'entities', 'seatInputs'];

// Turns the host's state into snapshots that carry only what changed since the previous one, down to single
// fields. WebSocket delivery is ordered and reliable, so a client that got the keyframe can follow the deltas.
export class SnapshotEncoder {
  private sentEntities = new Map<string, Map<string, string>>();
  private sentFields = new Map<string, string>();
  private lastState: EngineState | null = null;

  encode(state: EngineState, events: unknown[], keyframe = false): StateSnapshot {
    const full = keyframe || state !== this.lastState;
    if (full) this.forget();
    this.lastState = state;
    const entities: Identifiable[] = [];
    const patches: EntityPatch[] = [];
    const current = new Map<string, Map<string, string>>();
    for (const entity of state.entities) {
      const sent = this.sentEntities.get(entity.id);
      const { set, unset, json } = diffFields(syncedCopy(entity), sent);
      current.set(entity.id, json);
      if (!sent) entities.push(set as Identifiable);
      else if (Object.keys(set).length > 0 || unset.length > 0) patches.push(unset.length > 0 ? { id: entity.id, set, unset } : { id: entity.id, set });
    }
    const removed = [...this.sentEntities.keys()].filter(id => !current.has(id));
    this.sentEntities = current;
    const fields = diffFields(syncedCopy(this.simulationFields(state)), this.sentFields);
    this.sentFields = fields.json;
    return { keyframe: full, fields: fields.set, entities, patches, removed, events };
  }

  private simulationFields(state: EngineState): Record<string, unknown> {
    const fields: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(state)) if (!SKIPPED_FIELDS.includes(key)) fields[key] = value;
    return fields;
  }

  private forget(): void {
    this.sentEntities = new Map();
    this.sentFields = new Map();
  }
}
