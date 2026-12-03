import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { GameDefinition } from '@/session/contract/GameDefinition';
import type { GameInstance } from '@/session/contract/GameInstance';
import type { SessionState } from '@/session/state/SessionState';
import type { ClientState } from '@/session/state/ClientState';
import type { LocalDevices } from '@/session/input/LocalDevices';
import type { SessionView } from '@/session/ui/SessionView';

// Gathers what the session's screens show this frame.
export function buildSessionView<S extends EngineState, E extends AnyEvent>(
  definition: GameDefinition<S, E>, game: GameInstance<S, E>, session: SessionState,
  client: ClientState, devices: LocalDevices, state: S, roomCode: string | null,
): SessionView {
  return {
    session,
    client,
    title: definition.title,
    roomCode,
    minPlayers: definition.minPlayers,
    maxPlayers: definition.maxPlayers,
    joinPolicy: definition.joinPolicy,
    settings: definition.settings,
    seatColors: definition.seatColors,
    freeLocalDevices: devices.pads.filter(pad => !client.bindings.some(b => b.deviceId === pad.id)).length,
    scores: () => game.getScores(state),
    drawControls: (draw, x, y) => game.drawControls(draw, x, y),
  };
}
