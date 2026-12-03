// When a player who joins a running match starts playing:
// 'immediate' at once, 'nextRound' at the next round, 'nextMatch' when a new match starts.
// Until then they spectate.
export type JoinPolicy = 'immediate' | 'nextRound' | 'nextMatch';
