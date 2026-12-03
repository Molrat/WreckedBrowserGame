// 'waiting': no match yet (the state shown behind the lobby). 'playing': the core lives.
// 'gameOver': the results screen. 'finished': everyone has seen the results.
export type MatchPhase = 'waiting' | 'playing' | 'gameOver' | 'finished';
