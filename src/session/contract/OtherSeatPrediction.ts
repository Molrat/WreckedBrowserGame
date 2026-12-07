// How an online client's prediction drives the seats of other players between two snapshots:
// 'repeatInput' keeps each on the input the host last used for it (players who hold controls: steering, aiming);
// 'neutralInput' lets go of every control (players who mostly tap, or games where a wrongly held input does harm).
// Held buttons never count as new presses either way.
export type OtherSeatPrediction = 'repeatInput' | 'neutralInput';
