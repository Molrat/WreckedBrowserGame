export type StartMenuState = {
    playerConnections: PlayerConnectionState[];
}

export type PlayerConnectionState = {
    status: 'notJoined' | 'joined' | 'ready';
    seatId?: string | null;
}