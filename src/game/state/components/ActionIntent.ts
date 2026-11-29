// What an entity wants to do this frame, independent of where the decision comes from
// (gamepad, AI, replay, ...). Filled by an intent system, read by gameplay systems.
export type ActionIntent = {
  fireHeld: boolean;      // fire is being held (automatic weapons)
  firePressed: boolean;   // fire was pressed this frame (single-shot weapons)
  dropPressed: boolean;   // drop weapon was pressed this frame
  boostLeft: boolean;
  boostRight: boolean;
  boostBack: boolean;
};

export function createEmptyActionIntent(): ActionIntent {
  return {
    fireHeld: false,
    firePressed: false,
    dropPressed: false,
    boostLeft: false,
    boostRight: false,
    boostBack: false,
  };
}
