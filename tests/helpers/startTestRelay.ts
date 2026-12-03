import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { WebSocketServer, WebSocket as NodeWebSocket } from 'ws';
import { RelayServer } from '../../server/src/RelayServer';
import { RelayConnection } from '@/session/net/RelayConnection';

// A relay on a free local port, and a way to open browser-style connections to it.
export async function startTestRelay() {
  const http = createServer();
  const relay = new RelayServer(new WebSocketServer({ server: http, path: '/ws' }));
  await new Promise<void>(resolve => http.listen(0, resolve));
  const url = `ws://localhost:${(http.address() as AddressInfo).port}/ws`;
  return {
    connect: () => RelayConnection.open(url, u => new NodeWebSocket(u) as unknown as WebSocket),
    stop: () => { relay.close(); http.close(); },
  };
}

// Waits until the condition holds (network messages take a moment).
export async function until(condition: () => boolean, timeoutMs = 2000): Promise<void> {
  const start = Date.now();
  while (!condition()) {
    if (Date.now() - start > timeoutMs) throw new Error('Timed out waiting');
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}
