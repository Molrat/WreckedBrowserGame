// Which local device feeds which seat. Only the client that owns the device knows this.
// A binding is unconfirmed until the authority has created its seat.
export type DeviceBinding = {
  deviceId: string;
  seatId: string;
  confirmed: boolean;
  ageSeconds: number;
};
