// One seat's controller as sent to the host: [buttons bitmask, left x, left y, right x, right y, L2, R2].
// About a tenth of the GamepadState JSON, and input goes out every simulation step during a match.
export type PackedSeatPad = {
  seatId: string;
  pad: number[];
};
