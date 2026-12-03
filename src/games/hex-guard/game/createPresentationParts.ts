import type { GameState } from '@/games/hex-guard/state/GameState';
import type { GameEvent } from '@/games/hex-guard/events/eventTypes/GameEvent';
import type { PresentationParts } from '@/engine/core/PresentationParts';
import type { GameCreateContext } from '@/session/contract/GameCreateContext';
import { DepthSortedRenderer } from '@/engine/deviceOutput/graphics/DepthSortedRenderer';
import { ARENA } from '@/games/hex-guard/config/arenaConstants';
import { FixedCameraSystem } from '@/games/hex-guard/systems/camera/FixedCameraSystem';
import { ArenaBackgroundRenderer } from '@/games/hex-guard/deviceOutput/graphics/gameState/world/ArenaBackgroundRenderer';
import { HudRenderer } from '@/games/hex-guard/deviceOutput/graphics/gameState/ui/HudRenderer';
import { ResultsRenderer } from '@/games/hex-guard/deviceOutput/graphics/gameState/ui/ResultsRenderer';
import { BurstEffectRenderer } from '@/games/hex-guard/deviceOutput/graphics/effects/burst/BurstEffectRenderer';

// Everything Hex Guard shows: a still camera on the whole arena, the world, the HUD and the results.
// It has no sounds or music.
export function createPresentationParts(context: GameCreateContext): PresentationParts<GameState, GameEvent> {
  return {
    cameraDraw: context.cameraDraw,
    screenDraw: context.screenDraw,
    viewSystems: [new FixedCameraSystem({ x: 0, y: 0 }, ARENA.viewRadius)],
    renderers: [new ArenaBackgroundRenderer(), new DepthSortedRenderer()],   // background → core → enemies → bullets → ships
    screenRenderers: [new HudRenderer(), new ResultsRenderer()],
    effectRenderers: [new BurstEffectRenderer(context.cameraDraw)],
    soundPlayers: [],
    continuousSoundPlayers: [],
  };
}
