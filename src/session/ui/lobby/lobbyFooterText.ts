import type { SessionView } from '@/session/ui/SessionView';

// The one line at the bottom of the lobby that says what has to happen next.
export function lobbyFooterText(view: SessionView): string {
  const { session, minPlayers } = view;
  if (session.phase === 'countdown') return `Starting in ${Math.max(1, Math.ceil(session.countdownSeconds))}…`;
  if (session.seats.length === 0) return 'Press ✕ / A on a controller to join';
  if (session.seats.length < minPlayers) return `Waiting for at least ${minPlayers} players`;
  const notReady = session.seats.filter(s => s.status !== 'ready').length;
  return `Waiting for ${notReady} player${notReady === 1 ? '' : 's'} to press △ / Y`;
}
