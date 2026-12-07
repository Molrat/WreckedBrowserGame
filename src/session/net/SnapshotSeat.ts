import type { PackedSeatPad } from '@/session/net/PackedSeatPad';

// One seat's input as the host last used it, sent with every snapshot. A client's prediction keeps using it
// until the next snapshot, so other players' cars keep driving instead of coasting.
export type SnapshotSeat = PackedSeatPad & { connected: boolean };
