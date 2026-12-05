import { describe, it, expect, afterEach } from 'vitest';
import { SessionHost } from '@/session/host/SessionHost';
import { ONLINE_HOST_OPTIONS } from '@/session/host/SessionHostOptions';
import { RemoteInputStore } from '@/session/input/RemoteInputStore';
import { HostNetwork } from '@/session/net/HostNetwork';
import { announceRoom } from '@/session/net/announceRoom';
import { isRoomCreated, isRoomJoined } from '@/session/net/relayMessageGuards';
import { createNeutralGamepad } from '@/engine/state/input/createNeutralGamepad';
import { packPad } from '@/session/net/padPacking';
import type { HostToClient } from '@/session/net/HostToClient';
import type { RoomInfo } from '@/protocol/relay/RoomInfo';
import { FakeGame, fakeDefinition } from '../helpers/FakeGame';
import { startTestRelay, until } from '../helpers/startTestRelay';

let stopRelay = () => {};
afterEach(() => stopRelay());

async function onlineGame() {
  const relay = await startTestRelay();
  stopRelay = relay.stop;
  const game = new FakeGame();
  const definition = fakeDefinition(game, 'immediate');
  const host = new SessionHost(definition, game, ONLINE_HOST_OPTIONS);
  const remote = new RemoteInputStore();
  const hostLink = await relay.connect();
  hostLink.send({ type: 'hello', clientId: 'host', name: 'Hosty' });
  const announce = () => announceRoom('fake', 'Fake', 4, 'Hosty', host.session);
  hostLink.send({ type: 'createRoom', room: announce() });
  const { code } = await hostLink.waitFor(isRoomCreated);
  const network = new HostNetwork(hostLink, host, remote, announce);
  const clientLink = await relay.connect();
  const received: HostToClient[] = [];
  clientLink.onMessage(m => { if (m.type === 'fromHost') received.push(m.payload as HostToClient); });
  clientLink.send({ type: 'hello', clientId: 'c1', name: 'Clara' });
  clientLink.send({ type: 'joinRoom', code });
  await clientLink.waitFor(isRoomJoined);
  return { relay, host, remote, network, clientLink, received, code };
}

describe('online play through the relay', () => {
  it('sends a joining client the session and a full snapshot', async () => {
    const { received } = await onlineGame();
    await until(() => received.some(m => m.type === 'snapshot'));
    expect(received[0].type).toBe('session');
    const snapshot = received.find(m => m.type === 'snapshot');
    expect(snapshot?.type === 'snapshot' && snapshot.snapshot.keyframe).toBe(true);
  });

  it('lets a client join with its own seat and feed it input, and refuses host-only commands', async () => {
    const { host, remote, network, clientLink, received } = await onlineGame();
    clientLink.send({ type: 'toHost', payload: { type: 'command', command: { type: 'join', seatId: 'c1-1', clientId: 'c1', name: 'Clara' } } });
    clientLink.send({ type: 'toHost', payload: { type: 'command', command: { type: 'changeSetting', key: 'mode', step: 1 } } });
    await until(() => host.session.seats.length === 1);
    expect(host.session.seats[0].name).toBe('Clara');
    expect(host.session.settings.mode).toBe('a');
    const pad = { ...createNeutralGamepad('x'), cross: true };
    clientLink.send({ type: 'toHost', payload: { type: 'input', seq: 1, inputs: [{ seatId: 'c1-1', pad: packPad(pad) }, { seatId: 'someone-else', pad: packPad(pad) }] } });
    await until(() => { remote.nextStep(); return remote.get('c1-1') !== undefined; });
    expect(remote.get('c1-1')?.cross).toBe(true);
    expect(remote.inputAcks.c1).toBe(1);
    expect(remote.get('someone-else')).toBeUndefined();
    network.afterFrame([], 0.1);
    await until(() => received.some(m => m.type === 'session' && m.session.seats.length === 1));
  });

  it('holds a leaving client\'s seat as disconnected', async () => {
    const { host, clientLink } = await onlineGame();
    clientLink.send({ type: 'toHost', payload: { type: 'command', command: { type: 'join', seatId: 'c1-1', clientId: 'c1' } } });
    await until(() => host.session.seats.length === 1);
    clientLink.close();
    await until(() => host.session.seats[0].status === 'disconnected');
  });

  it('lists the room, with its player count, for anyone watching', async () => {
    const { relay, host, network, clientLink, code } = await onlineGame();
    const watcher = await relay.connect();
    let rooms: RoomInfo[] = [];
    watcher.onMessage(m => { if (m.type === 'rooms') rooms = m.rooms; });
    watcher.send({ type: 'watchRooms' });
    await until(() => rooms.length === 1);
    expect(rooms[0]).toMatchObject({ code, gameTitle: 'Fake', hostName: 'Hosty', players: 0 });
    clientLink.send({ type: 'toHost', payload: { type: 'command', command: { type: 'join', seatId: 'c1-1', clientId: 'c1' } } });
    await until(() => host.session.seats.length === 1);
    network.afterFrame([], 0.1);
    await until(() => rooms[0]?.players === 1);
  });
});
