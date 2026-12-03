// Entity fields the host needs for simulating but clients never need for showing the game.
// Leaving them out keeps snapshots small.
export const UNSYNCED_ENTITY_KEYS: readonly string[] = ['currentGamepad', 'previousGamepad', 'forces', 'impulses'];
