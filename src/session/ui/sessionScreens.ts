import type { ISessionScreen } from '@/session/ui/ISessionScreen';
import { LobbyScreen } from '@/session/ui/lobby/LobbyScreen';
import { JoinAndWaitOverlay } from '@/session/ui/overlays/JoinAndWaitOverlay';
import { DisconnectOverlay } from '@/session/ui/overlays/DisconnectOverlay';
import { ScoreboardOverlay } from '@/session/ui/overlays/ScoreboardOverlay';
import { PauseOverlay } from '@/session/ui/overlays/PauseOverlay';

// The session's screens, in drawing order (later ones on top).
export function sessionScreens(): ISessionScreen[] {
  return [new LobbyScreen(), new JoinAndWaitOverlay(), new DisconnectOverlay(), new ScoreboardOverlay(), new PauseOverlay()];
}
