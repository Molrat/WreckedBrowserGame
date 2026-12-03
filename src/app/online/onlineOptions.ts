import type { OnlineOptions } from '@/session/net/OnlineOptions';
import { RELAY_PATH } from '@/protocol/relay/relaySettings';
import { loadClientId } from '@/app/profile/clientId';
import { loadNickname } from '@/app/profile/nickname';

// The relay is on this site, at /ws.
export function onlineOptions(): OnlineOptions {
  const scheme = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return {
    relayUrl: `${scheme}://${window.location.host}${RELAY_PATH}`,
    clientId: loadClientId(),
    name: loadNickname() || 'Player',
  };
}
