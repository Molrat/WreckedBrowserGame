export type WaveState = {
  wave: number;                 // the current wave, 0 before the first
  toSpawn: number;              // enemies of this wave still to appear
  spawnTimer: number;           // s until the next enemy appears
  nextWaveIn: number | null;    // s until the next wave once this one is cleared, null while it runs
  wavesSurvived: number;        // set when the core falls
};
