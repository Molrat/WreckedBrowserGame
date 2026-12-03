import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { RelayServer } from './RelayServer';
import { MAX_MESSAGE_BYTES, RELAY_PATH } from '../../src/protocol/relay/relaySettings';

// The Polygoniac relay: one WebSocket endpoint at /ws. PORT defaults to 8787.
const port = Number(process.env.PORT ?? 8787);
const http = createServer((_request, response) => {
  response.writeHead(200, { 'content-type': 'text/plain' });
  response.end('Polygoniac relay\n');
});
const sockets = new WebSocketServer({ server: http, path: RELAY_PATH, perMessageDeflate: true, maxPayload: MAX_MESSAGE_BYTES });
const relay = new RelayServer(sockets);

http.listen(port, () => console.log(`Polygoniac relay listening on :${port}${RELAY_PATH}`));
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    relay.close();
    http.close(() => process.exit(0));
  });
}
