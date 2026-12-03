// A running local session, so the page can close it again.
export type LocalSessionHandle = {
  stop(): void;
};
