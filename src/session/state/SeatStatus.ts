// lobby: joined, not ready · ready: ready for the match · waiting: joined a running match, spectating
// active: playing · disconnected: device or connection lost, seat held for a while
export type SeatStatus = 'lobby' | 'ready' | 'waiting' | 'active' | 'disconnected';
