// What a host tells the relay about its room, for the public room list.
export type RoomAnnouncement = {
  gameId: string;
  gameTitle: string;
  hostName: string;
  phase: 'lobby' | 'playing';
  players: number;
  maxPlayers: number;
};
