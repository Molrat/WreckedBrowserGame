// Letters that can't be mistaken for each other when read aloud or typed.
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

// A 4-letter room code not in use yet.
export function createRoomCode(inUse: (code: string) => boolean): string {
  let code = '';
  do {
    code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
  } while (inUse(code));
  return code;
}
