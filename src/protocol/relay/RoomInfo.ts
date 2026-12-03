import type { RoomAnnouncement } from './RoomAnnouncement';

// One open room in the room list.
export type RoomInfo = RoomAnnouncement & { code: string };
