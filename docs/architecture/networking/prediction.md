# Prediction

Without prediction, a client sees the game a round trip late: its input travels to the host, the host simulates, and the snapshot travels back. Its own car answers the controller late, and other players' cars are shown where they were, not where they are.

A client therefore runs its own copy of the whole game, a little ahead of the host, and draws that. Every snapshot restarts the copy from the host's state. The prediction knows nothing about cars, wheels or weapons: whatever a game puts in its state is predicted, because it is all just the simulation running.

Code: [src/session/net/prediction/](../../../src/session/net/prediction/) and [RemoteInputStore](../../../src/session/input/RemoteInputStore.ts). It runs only during a match, and is the same for every game.

## How it works

1. **One input per step.** During a match the client's `InputSender` keeps the simulation's step clock and sends one input per step, each with a rising `seq`. At 144 Hz that is still 60 inputs a second; a frame that takes two steps sends two.
2. **The host uses one input per step too.** `RemoteInputStore` queues each client's inputs. Before every host step (`SessionSeatRouter.route`) each client's next input comes into use. With nothing new, the last one is used again; with more than 4 waiting (the host fell behind a burst), one is skipped per step to catch up. So an input lands on as many steps on the host as on the client, and the client's replay ends where its copy already was.
3. **Snapshots carry what the client needs to restart.** `inputAcks`: per client, the `seq` of the input in use when the snapshot was taken. `seats`: every seat's input in use, packed (about 15 characters each).
4. **Predicting** (`WorldPredictor`):
   - It keeps a copy of the game and the input of every step this client took that the host hasn't used yet.
   - When a snapshot arrives, it restarts the copy from the host's state (`structuredClone`, `restoreUnsyncedFields`), gives every seat the input from `seats`, and replays the steps after the ack: about one round trip of steps.
   - Each step after that, own seats get this client's input. Other seats get what the game chose in its `GameDefinition` (`otherSeatPrediction`):
     - `'repeatInput'` (the default, used by both current games): the input they had in the snapshot. Most of the time a driver holds the same throttle and steering for longer than a snapshot interval, so other cars keep driving as they were instead of coasting.
     - `'neutralInput'`: every control let go. For games where players mostly tap, so "still holding it" is usually the wrong guess. Own seats still start from the host's input, so a held button doesn't become a new press in the replay.
     - Either way held buttons never count as new presses, so no extra shots or jumps are predicted.
   - It steps with `game.simulation`, the same code the host runs. The copy's events are thrown away; sounds and effects come from the host.
5. **Showing** (`ClientPrediction.show`, `showPredictedEntities`): for one frame, every entity of the host's state is swapped for its predicted version, drawn between its last two predicted steps. Then the host's entities are put back.
   - Entities only the copy has (a shot it guessed) are not drawn: they appear when the host confirms them. Ids can't clash: the id counter lives in the simulation state, so the copy's new ids come after every id in the snapshot.
   - Entities only the host's state has (the copy guessed one was gone) are drawn as the host sent them.
   - Fields outside the entities (round timers, scores) come from the host.
6. **Smoothing** (`CorrectionSmoother`): when a snapshot disagrees with the prediction (another player steered, a collision) every entity's difference fades out over about 0.1 s instead of jumping. Corrections over 4 m (a respawn, a new round) show at once.

## Limits

- **Other players' changes of input arrive late.** When an opponent steers, the copy keeps them on their old input until the next snapshot says otherwise, and the smoothing hides the correction. A sudden swerve shows as a short glide.
- **Things the host creates appear a round trip late,** your own shots included.
- **No ack, no prediction.** Before the host has used any of a client's input (a new match, or a new host after a migration), the client shows the host's state. Its steps are kept, so the first snapshot with an ack replays them all.
- **Replay is capped at 2 s of steps.** On a slower connection the prediction stops trying to catch up.
- **The cost is one simulation step per step taken, plus a state copy and about one round trip of steps per snapshot.** That's cheap for the current games. A game with a heavy simulation would want a cheaper copy than `structuredClone`.

## Measured

[tests/net/predictionUnderLag.test.ts](../../../tests/net/predictionUnderLag.test.ts) runs a Void Racer host and guest in Node, joined by a link with 40–60 ms delay each way that keeps messages in order, as TCP does. Both drive at full throttle (cars at 19–26 m/s), weaving with sharp flicks. For every frame the guest draws, it compares each car with where it really was at that moment of the race on the host. "Speed change" is how much a drawn car's speed changes from one frame to the next: lower is smoother. The level seed is fixed, so runs repeat exactly.

60 Hz guest, 90th percentiles:

| | Own car error | Other car error | Own car speed change | Other car speed change |
|---|---|---|---|---|
| Before: own car only, host uses the latest input | 0.37 m | 4.7 m | 4.5 m/s | 29 m/s |
| Now, `'repeatInput'` | 0.02 m | 0.03 m | 0.6 m/s | 0.6 m/s |
| Now, `'neutralInput'` | 0.14 m | 0.40 m | 1.0 m/s | 1.3 m/s |

On a 144 Hz guest the numbers are about the same (other car speed change: 20 m/s before, 0.6 m/s now). With `'neutralInput'` the other car is guessed worse while it steers, and the own car is off where the two bump; for a racing game that's why `'repeatInput'` is the default. Part of the smoothness gain comes from `FixedStepAccumulator.alpha`, which no longer clamps to 0 after a step that ran early, so drawn motion doesn't stall for a frame. That also helps the host's own drawing.
