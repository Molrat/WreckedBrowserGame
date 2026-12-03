const CLIENT_ID_KEY = 'polygoniac.clientId';

// Who this browser tab is to the relay. It survives a reload, so a reloaded player can take their
// seat back, but each tab is its own player.
export function loadClientId(): string {
  let id = sessionStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(CLIENT_ID_KEY, id);
  }
  return id;
}
