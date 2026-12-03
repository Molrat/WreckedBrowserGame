// A client asking for a new seat: the id it chose, who it is, and optionally the player's name.
export type SeatRequest = {
  seatId: string;
  clientId: string;
  name?: string;
};
