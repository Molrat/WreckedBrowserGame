// Everything a client can ask the session's authority to do. Locally the authority is in the same
// page; online these are the messages a client sends to the host.
export type SessionCommand =
  | { type: 'join'; seatId: string; clientId: string; name?: string }
  | { type: 'setReady'; seatId: string; ready: boolean }
  | { type: 'leave'; seatId: string }
  | { type: 'changeSetting'; key: string; step: 1 | -1 }
  | { type: 'disconnect'; seatId: string }
  | { type: 'reconnect'; seatId: string }
  | { type: 'pause'; seatId: string }
  | { type: 'resume' }
  | { type: 'endMatch' };
