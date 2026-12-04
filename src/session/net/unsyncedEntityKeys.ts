// Entity fields the host needs for simulating but clients never need for showing the game.
// Leaving them out keeps snapshots small. restoreUnsyncedFields puts them back when a client must simulate.
export const UNSYNCED_ENTITY_KEYS: readonly string[] = ['currentGamepad', 'previousGamepad'];
