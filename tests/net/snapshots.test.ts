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
    expect(delta.entities.map(e => e.id)).toEqual(['c']);
    expect(delta.patches).toEqual([{ id: 'b', set: { name: 'moved' } }]);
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

  it('sends only the fields of an entity that changed, and rounds numbers', () => {
    const host = createEngineState();
    host.entities.push({ id: 'car', name: 'cyan', shape: [1, 2, 3], position: { x: 1.123456789, y: 0 } } as never);
    const encoder = new SnapshotEncoder();
    const client = createEngineState();
    applySnapshot(client, encoder.encode(host, []));
    expect((client.entities[0] as never as { position: { x: number } }).position.x).toBe(1.1235);
    (host.entities[0] as never as { position: { x: number } }).position.x = 2.00001;
    delete (host.entities[0] as never as { name?: string }).name;
    const delta = encoder.encode(host, []);
    expect(delta.patches).toEqual([{ id: 'car', set: { position: { x: 2, y: 0 } }, unset: ['name'] }]);
    applySnapshot(client, delta);
    expect(client.entities[0]).toEqual({ id: 'car', shape: [1, 2, 3], position: { x: 2, y: 0 } });
  });

  it('sends a non-entity field only when it changed', () => {
    const host = createEngineState();
    const encoder = new SnapshotEncoder();
    encoder.encode(host, []);
    expect(encoder.encode(host, []).fields).toEqual({});
    host.time.total = 5;
    expect(encoder.encode(host, []).fields).toEqual({ time: { total: 5 } });
  });
});
