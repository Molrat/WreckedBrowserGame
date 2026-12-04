import type { ClientToHost } from '@/session/net/ClientToHost';

// Checks the shape of what a client sent before the host trusts it. Returns null for anything else.
export function readClientMessage(payload: unknown): ClientToHost | null {
  if (typeof payload !== 'object' || payload === null || !('type' in payload)) return null;
  if (payload.type === 'command' && 'command' in payload && typeof payload.command === 'object' && payload.command !== null) {
    return payload as ClientToHost;
  }
  if (payload.type === 'input' && 'inputs' in payload && Array.isArray(payload.inputs) && 'seq' in payload && typeof payload.seq === 'number') {
    return payload as ClientToHost;
  }
  return null;
}
