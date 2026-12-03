import type { GameState } from '@/games/hex-guard/state/GameState';
import type { EventBus } from '@/games/hex-guard/events/EventBus';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import { isCore } from '@/games/hex-guard/queries/Core/isCore';

// When the core has no health left the match is over: open the results screen.
export class CoreDestroyedSystem implements ISystem {
  update(state: GameState, _eventBus: EventBus, _dt: number): void {
    if (state.phase !== 'playing') return;
    const core = state.entities.find(isCore);
    if (!core || core.health > 0) return;
    state.phase = 'gameOver';
    state.waves.wavesSurvived = Math.max(0, state.waves.wave - 1);
  }
}
