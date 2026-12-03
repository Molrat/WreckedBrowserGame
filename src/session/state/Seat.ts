import type { SeatStatus } from '@/session/state/SeatStatus';

// One player in the session: one person on one device, on one client.
export type Seat = {
  seatId: string;
  clientId: string;                     // the client whose device feeds this seat
  name: string;
  colorIndex: number;
  status: SeatStatus;
  statusBeforeDisconnect: SeatStatus | null;
  disconnectedSeconds: number;
};
