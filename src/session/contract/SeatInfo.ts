// What a game learns about a player seat when it enters the match.
export type SeatInfo = {
  seatId: string;
  name: string;
  colorIndex: number;   // index into the game's seatColors
};
