import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const CHECK_MS = 10000;

function hashOf(file: string): string | null {
  try {
    return createHash('sha256').update(readFileSync(file)).digest('hex');
  } catch {
    return null;
  }
}

// In production the relay runs from a symlinked release that each deploy may replace. When the file
// behind the path changes, call onNewRelease (the relay exits and Docker starts the new one). A deploy
// that ships an identical relay changes nothing, so open rooms survive deploys of the site alone.
export function watchForNewRelease(file: string, onNewRelease: () => void): void {
  const running = hashOf(file);
  setInterval(() => {
    const deployed = hashOf(file);
    if (deployed && deployed !== running) onNewRelease();
  }, CHECK_MS).unref();
}
