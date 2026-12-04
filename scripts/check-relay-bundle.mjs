// Starts the built relay (server/dist/relay.mjs) and talks to it like a browser would: the bundle must survive
// real traffic, including messages large enough to be compressed. Runs after every relay build.
import { spawn } from 'node:child_process';
import { WebSocket } from 'ws';

const port = 20000 + Math.floor(Math.random() * 20000);
const relay = spawn(process.execPath, ['server/dist/relay.mjs'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] });
const fail = message => { console.error(`Relay bundle check failed: ${message}`); relay.kill(); process.exit(1); };
relay.on('exit', code => fail(`the relay exited (code ${code})`));
setTimeout(() => fail('timed out'), 10000).unref();
await new Promise(resolve => relay.stdout.once('data', resolve));

const socket = new WebSocket(`ws://127.0.0.1:${port}/ws`, { perMessageDeflate: true });
socket.on('error', error => fail(error.message));
socket.on('open', () => {
  socket.send(JSON.stringify({ type: 'hello', clientId: 'bundle-check-client', name: 'Bundle check' }));
  const room = { gameId: 'check', gameTitle: 'Check'.repeat(400), hostName: 'Host', phase: 'lobby', players: 1, maxPlayers: 4 };
  socket.send(JSON.stringify({ type: 'createRoom', room }));
});
socket.on('message', data => {
  if (JSON.parse(String(data)).type !== 'roomCreated') return;
  console.log('Relay bundle check passed.');
  relay.removeAllListeners('exit');
  relay.kill();
  process.exit(0);
});
