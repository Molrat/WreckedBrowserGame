import { UNSYNCED_ENTITY_KEYS } from '@/session/net/unsyncedEntityKeys';

// Decimals kept for numbers in snapshots: 0.1 mm for metres, 0.0001 rad for angles. Shorter messages,
// and a value that only wobbles in its last digits no longer counts as changed.
const SCALE = 1e4;

function synced(key: string, value: unknown): unknown {
  if (UNSYNCED_ENTITY_KEYS.includes(key)) return undefined;
  if (typeof value === 'number' && !Number.isInteger(value)) return Math.round(value * SCALE) / SCALE;
  return value;
}

// A plain copy of a record as clients get it: unsynced fields left out, numbers rounded.
export function syncedCopy(value: object): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value, synced)) as Record<string, unknown>;
}
