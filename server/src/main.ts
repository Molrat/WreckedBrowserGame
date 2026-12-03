import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { RelayServer } from './RelayServer';
import { watchForNewRelease } from './watchForNewRelease';
import { MAX_MESSAGE_BYTES, RELAY_PATH } from '../../src/protocol/relay/relaySettings';

// The Polygoniac relay: one WebSocket endpoint at /ws. PORT defaults to 8787. RELAY_WATCH (production):
// the deployed relay file; the relay restarts itself when a deploy changes it.
const port = Number(process.env.PORT ?? 8787);
const http = createServer((_request, response) => {
  response.writeHead(200, { 'content-type': 'text/plain' });
  response.end('Polygoniac relay\n');
});
const sockets = new WebSocketServer({ server: http, path: RELAY_PATH, perMessageDeflate: true, maxPayload: MAX_MESSAGE_BYTES });
const relay = new RelayServer(sockets);

http.listen(port, () => console.log(`Polygoniac relay listening on :${port}${RELAY_PATH}`));
function shutDown(): void {
  relay.close();
  http.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();   // don't wait forever for slow connections
}
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, shutDown);
if (process.env.RELAY_WATCH) {
  watchForNewRelease(process.env.RELAY_WATCH, () => {
    console.log('A new relay was deployed: restarting.');
    shutDown();
  });
}
