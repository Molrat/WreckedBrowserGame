import type { SessionPhase } from '@/session/state/SessionPhase';
import type { Seat } from '@/session/state/Seat';
import type { SettingValues } from '@/session/contract/SettingValues';

// The state the session's authority (the host) owns and every client sees. Plain data.
export type SessionState = {
  phase: SessionPhase;
  countdownSeconds: number;
  settings: SettingValues;
  seats: Seat[];
  pausedBySeatId: string | null;
  endMatchRequested: boolean;
};
