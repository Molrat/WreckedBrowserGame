// How to reach the relay and who this browser is there.
export type OnlineOptions = {
  relayUrl: string;
  clientId: string;       // stays the same across reloads in this tab, so a reconnect gets its seats back
  name: string;
  createSocket?(url: string): WebSocket;    // tests pass a Node WebSocket
};
