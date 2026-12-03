const NICKNAME_KEY = 'polygoniac.nickname';
const MAX_LENGTH = 16;

// The player's name, kept in this browser until accounts exist. Empty when never set.
export function loadNickname(): string {
  return localStorage.getItem(NICKNAME_KEY) ?? '';
}

export function saveNickname(name: string): void {
  const clean = name.trim().slice(0, MAX_LENGTH);
  if (clean) localStorage.setItem(NICKNAME_KEY, clean);
  else localStorage.removeItem(NICKNAME_KEY);
}
