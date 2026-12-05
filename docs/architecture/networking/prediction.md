# Own-entity prediction

Without prediction, a client's own car moves a full round trip after the controller does: input travels to the host, the host simulates, and the snapshot travels back. Prediction removes that delay for the entities a client's own seats control. Everything else is still drawn as the host sent it.

Code: [src/session/net/prediction/](../../../src/session/net/prediction/). It runs only during a match, and is the same for every game.

## How it works

1. **Numbered input.** During a match `InputSender` sends this page's pads every simulation step, each message with a rising `seq`.
2. **Acks.** The host remembers each client's last `seq`. Every snapshot carries `inputAcks`: what the host had seen when it took it.
3. **Predicting** (`OwnEntityPredictor`):
   - It keeps a copy of the game and the input of every step it predicted.
   - When a snapshot arrives, it restarts the copy from the host's state (`structuredClone`, `restoreUnsyncedFields`) and replays the steps whose input the host hadn't seen yet: about one round trip of steps.
   - Each frame it steps the copy with this frame's input, using `game.simulation`, the same code the host runs. The copy's events are thrown away; sounds and effects still come from the host.
4. **Showing** (`ClientPrediction.show`, `showPredictedEntities`): for one frame, the entities of this page's own seats, and everything mounted on them (a car's wheels and weapons), are swapped for their predicted versions. They're drawn between their last two predicted steps, as the host draws its own entities. Then the host's entities are put back.
5. **Smoothing** (`CorrectionSmoother`): a snapshot that disagrees with the prediction, for example after a collision with another player, would make your car jump. Instead the difference fades out over about 0.1 s. Corrections over 4 m (a respawn, a new round) show at once.

## Limits

- **Other entities run on neutral input in the copy.** A bump with another player is only right once the host's snapshot arrives, and the smoothing hides that correction.
- **No ack, no prediction.** Before the host has acknowledged anything (a new match, or a new host after a migration), the client shows the host's state.
- **Replay is capped at 2 s of steps.** On a slower connection the prediction stops trying to catch up.
- **The cost is one extra simulation step per frame, plus a state copy and about one round trip of steps per snapshot.** That's cheap for the current games. A game with a heavy simulation would want a cheaper copy than `structuredClone`.

## Measured

- **Setup:** headless Chrome, both pages 60 ms from the relay each way (about 240 ms round trip), a guest driving with steady input.
- **Replay length:** about 17 steps per snapshot.
- **Corrections:** half of them under 1 cm; 90% under 0.4 m.
- **Smoothness:** the change in the drawn car's speed from one frame to the next.

  | | Median | 90th percentile |
  |---|---|---|
  | Smoothing and interpolation off | 4.8 m/s | 29 m/s |
  | Both on | 3.6 m/s | 13 m/s |

  Part of what remains is headless Chrome's uneven frame timing.
