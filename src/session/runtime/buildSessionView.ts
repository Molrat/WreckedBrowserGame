import type { EngineState } from '@/engine/core/EngineState';
import type { AnyEvent } from '@/engine/core/EngineEvent';
import type { SessionLoopParts } from '@/session/runtime/SessionLoopParts';
import type { SessionView } from '@/session/ui/SessionView';

// Gathers what the session's screens show this frame.
export function buildSessionView<S extends EngineState, E extends AnyEvent>(parts: SessionLoopParts<S, E>): SessionView {
  const { definition, game, host, clientState, devices } = parts;
  return {
    session: host.session,
    client: clientState,
    title: definition.title,
    minPlayers: definition.minPlayers,
    maxPlayers: definition.maxPlayers,
    joinPolicy: definition.joinPolicy,
    settings: definition.settings,
    seatColors: definition.seatColors,
    freeLocalDevices: devices.pads.filter(pad => !clientState.bindings.some(b => b.deviceId === pad.id)).length,
    scores: () => game.getScores(host.state),
    drawControls: (draw, x, y) => game.drawControls(draw, x, y),
  };
}
