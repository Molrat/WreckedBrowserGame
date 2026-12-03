// How a host treats pauses. Locally one player's pause menu or lost controller stops the game for
// everyone on the screen; online the game keeps running and a pause menu is personal.
export type SessionHostOptions = {
  pauseForEveryone: boolean;
};

export const LOCAL_HOST_OPTIONS: SessionHostOptions = { pauseForEveryone: true };
export const ONLINE_HOST_OPTIONS: SessionHostOptions = { pauseForEveryone: false };
