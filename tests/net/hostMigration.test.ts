import { describe, it, expect, afterEach } from 'vitest';
import type { RelayServerMessage } from '@/protocol/relay/RelayServerMessage';
import type { RoomInfo } from '@/protocol/relay/RoomInfo';
import { isRoomCreated, isRoomJoined } from '@/session/net/relayMessageGuards';
import { startTestRelay, until } from '../helpers/startTestRelay';

let stopRelay = () => {};
afterEach(() => stopRelay());

async function roomWithTwoClients() {
  const relay = await startTestRelay();
  stopRelay = relay.stop;
  const host = await relay.connect();
  host.send({ type: 'hello', clientId: 'host', name: 'Hosty' });
  host.send({ type: 'createRoom', room: { gameId: 'fake', gameTitle: 'Fake', hostName: 'Hosty', phase: 'playing', players: 3, maxPlayers: 4 } });
  const { code } = await host.waitFor(isRoomCreated);
  const join = async (clientId: string, name: string) => {
    const link = await relay.connect();
    const received: RelayServerMessage[] = [];
    link.onMessage(m => received.push(m));
    link.send({ type: 'hello', clientId, name });
    link.send({ type: 'joinRoom', code });
    await link.waitFor(isRoomJoined);
    return { link, received };
  };
  const first = await join('c1', 'Clara');
  const second = await join('c2', 'Dirk');
  return { relay, host, first, second, code };
}

describe('host migration', () => {
  it('hands the room to the longest-connected client when the host leaves', async () => {
    const { host, first, second } = await roomWithTwoClients();
    host.close();
    const expected = { type: 'hostChanged', hostClientId: 'c1', previousHostClientId: 'host' };
    await until(() => first.received.some(m => m.type === 'hostChanged') && second.received.some(m => m.type === 'hostChanged'));
    expect(first.received.find(m => m.type === 'hostChanged')).toEqual(expected);
    expect(second.received.find(m => m.type === 'hostChanged')).toEqual(expected);
  });

  it('routes the remaining clients to the new host, and lists the room under its name', async () => {
    const { relay, host, first, second, code } = await roomWithTwoClients();
    host.close();
    await until(() => first.received.some(m => m.type === 'hostChanged'));
    second.link.send({ type: 'toHost', payload: 'hello new host' });
    await until(() => first.received.some(m => m.type === 'fromClient'));
    expect(first.received.find(m => m.type === 'fromClient')).toEqual({ type: 'fromClient', clientId: 'c2', payload: 'hello new host' });
    first.link.send({ type: 'toClients', payload: 'snapshot' });
    await until(() => second.received.some(m => m.type === 'fromHost'));
    const watcher = await relay.connect();
    let rooms: RoomInfo[] = [];
    watcher.onMessage(m => { if (m.type === 'rooms') rooms = m.rooms; });
    watcher.send({ type: 'watchRooms' });
    await until(() => rooms.length === 1);
    expect(rooms[0]).toMatchObject({ code, hostName: 'Clara' });
  });

  it('closes the room when the host was alone in it', async () => {
    const { relay, host, first, second } = await roomWithTwoClients();
    first.link.close();
    second.link.close();
    await new Promise(resolve => setTimeout(resolve, 50));
    host.close();
    const watcher = await relay.connect();
    let rooms: RoomInfo[] | null = null;
    watcher.onMessage(m => { if (m.type === 'rooms') rooms = m.rooms; });
    await new Promise(resolve => setTimeout(resolve, 50));
    watcher.send({ type: 'watchRooms' });
    await until(() => rooms !== null);
    expect(rooms).toEqual([]);
  });
});
