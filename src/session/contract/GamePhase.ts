// Where a running match is, as far as the session needs to know.
// 'betweenRounds': players waiting for the next round may enter now.
// 'finished': the match is over and everyone has seen the result; the session returns to the lobby.
export type GamePhase = 'playing' | 'betweenRounds' | 'gameOver' | 'finished';
