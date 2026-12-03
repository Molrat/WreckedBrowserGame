import { describe, it, expect } from 'vitest';
import { SnapshotEncoder } from '@/session/net/SnapshotEncoder';
import { applySnapshot } from '@/session/net/applySnapshot';
import { createEngineState } from '../helpers/createEngineState';

describe('snapshots', () => {
  it('sends only what changed, and a client ends up with the host\'s entities', () => {
    const host = createEngineState();
    host.entities.push({ id: 'a', name: 'still' }, { id: 'b', name: 'moving' });
    const encoder = new SnapshotEncoder();
    const client = createEngineState();
    applySnapshot(client, encoder.encode(host, []));
    host.entities[1].name = 'moved';
    host.entities.splice(0, 1);
    host.entities.push({ id: 'c', name: 'new' });
    const delta = encoder.encode(host, []);
    expect(delta.keyframe).toBe(false);
    expect(delta.entities.map(e => e.id)).toEqual(['b', 'c']);
    expect(delta.removed).toEqual(['a']);
    applySnapshot(client, delta);
    expect(client.entities).toEqual(host.entities);
  });

  it('never sends local fields or controller state', () => {
    const host = createEngineState();
    host.entities.push({ id: 'p', name: 'player', currentGamepad: {} } as never);
    const snapshot = new SnapshotEncoder().encode(host, []);
    expect(Object.keys(snapshot.fields)).not.toContain('camera');
    expect(Object.keys(snapshot.fields)).not.toContain('input');
    expect(snapshot.entities[0]).not.toHaveProperty('currentGamepad');
  });
});
