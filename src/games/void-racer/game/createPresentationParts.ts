import type { GameState } from '@/games/void-racer/state/GameState';
import type { GameEvent } from '@/games/void-racer/events/eventTypes/GameEvent';
import type { PresentationParts } from '@/engine/core/PresentationParts';
import type { GameCreateContext } from '@/session/contract/GameCreateContext';
import { renderWhen } from '@/engine/deviceOutput/graphics/renderWhen';
import { DepthSortedRenderer } from '@/engine/deviceOutput/graphics/DepthSortedRenderer';
import { CameraSystem } from '@/engine/systems/camera/CameraSystem';
import { CAMERA_CONSTANTS } from '@/games/void-racer/deviceOutput/config/cameraConstants';
import { WorldBackgroundRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/world/WorldBackgroundRenderer';
import { InbetweenLevelsMenuRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/InbetweenLevelsMenuRenderer';
import { EndOfGameMenuRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/EndOfGameMenuRenderer';
import { RoundWonRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/RoundWonRenderer';
import { CountdownRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/CountdownRenderer';
import { PlayerDeathEffectRenderer } from '@/games/void-racer/deviceOutput/graphics/effects/deathExplosion/PlayerDeathEffectRenderer';
import { WeaponFireEffectRenderer } from '@/games/void-racer/deviceOutput/graphics/effects/weaponFire/WeaponFireEffectRenderer';
import { AudioCache } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/AudioCache';
import { MenuSoundPlayer } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/MenuSoundPlayer';
import { WeaponSoundPlayer } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/WeaponSoundPlayer';
import { GameplaySoundPlayer } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/GameplaySoundPlayer';
import { MusicPlayer } from '@/games/void-racer/deviceOutput/audio/continuousSounds/MusicPlayer';

const isPlaying = (s: GameState) => s.ui.openMenu === null;

// Everything Void Racer shows and plays: camera, world, its own menus, effects, sounds and music.
export function createPresentationParts(context: GameCreateContext): PresentationParts<GameState, GameEvent> {
  const audioCache = new AudioCache();
  return {
    cameraDraw: context.cameraDraw,
    screenDraw: context.screenDraw,
    viewSystems: [new CameraSystem(CAMERA_CONSTANTS)],
    renderers: [
      new WorldBackgroundRenderer(),
      renderWhen(isPlaying, new DepthSortedRenderer()),  // platforms → platform text → players → tires
    ],
    screenRenderers: [new InbetweenLevelsMenuRenderer(), new EndOfGameMenuRenderer(), new RoundWonRenderer(), new CountdownRenderer()],
    effectRenderers: [new PlayerDeathEffectRenderer(context.cameraDraw), new WeaponFireEffectRenderer(context.cameraDraw)],
    soundPlayers: [new MenuSoundPlayer(audioCache), new WeaponSoundPlayer(audioCache), new GameplaySoundPlayer(audioCache)],
    continuousSoundPlayers: [new MusicPlayer()],
  };
}
