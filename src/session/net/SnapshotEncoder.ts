import type { EngineState } from '@/engine/core/EngineState';
import type { StateSnapshot } from '@/session/net/StateSnapshot';
import { LOCAL_STATE_KEYS } from '@/engine/core/localStateKeys';
import { UNSYNCED_ENTITY_KEYS } from '@/session/net/unsyncedEntityKeys';

const SKIPPED_FIELDS: readonly string[] = [...LOCAL_STATE_KEYS, 'entities', 'seatInputs'];

// Turns the host's state into snapshots that carry only what changed since the previous one.
// WebSocket delivery is ordered and reliable, so a client that got the keyframe can follow the deltas.
export class SnapshotEncoder {
  private sent = new Map<string, string>();
  private lastState: EngineState | null = null;

  encode(state: EngineState, events: unknown[], keyframe = false): StateSnapshot {
    const full = keyframe || state !== this.lastState;
    if (full) this.sent = new Map();
    this.lastState = state;
    const entities = [];
    const current = new Map<string, string>();
    for (const entity of state.entities) {
      const json = JSON.stringify(entity, (key, value) => (UNSYNCED_ENTITY_KEYS.includes(key) ? undefined : value));
      current.set(entity.id, json);
      if (this.sent.get(entity.id) !== json) entities.push(JSON.parse(json));
    }
    const removed = full ? [] : [...this.sent.keys()].filter(id => !current.has(id));
    this.sent = current;
    const fields: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(state)) if (!SKIPPED_FIELDS.includes(key)) fields[key] = value;
    return { keyframe: full, fields: JSON.parse(JSON.stringify(fields)), entities, removed, events };
  }
}
