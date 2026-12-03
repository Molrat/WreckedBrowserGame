// The relay's address on the site (Caddy and the Vite dev server forward it to the relay).
export const RELAY_PATH = '/ws';
// The relay refuses bigger messages and closes the connection.
export const MAX_MESSAGE_BYTES = 1024 * 1024;
