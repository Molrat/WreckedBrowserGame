import type { Identifiable } from '@/game/state/components/Identifiable';
import type { InputState } from '@/game/state/input/InputState';
import type { Camera } from '@/game/state/components/camera/Camera';

// The part of the game state the engine knows about. Games extend this with their own fields.
export type EngineState = {
  input: InputState;
  entities: Identifiable[];
  deadEntities: Identifiable[];
  time: { total: number };
  camera: Camera;
  aspectRatio: number;
};
