import type { InputState } from '@/engine/state/input/InputState';
import type { Camera } from '@/engine/state/components/camera/Camera';

// The part of the state that belongs to one client and is never sent to other players:
// raw device input and the view of the world.
export type EngineLocalState = {
  input: InputState;
  camera: Camera;
  aspectRatio: number;
};
