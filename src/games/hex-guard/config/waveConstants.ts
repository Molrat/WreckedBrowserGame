// Wave size = (baseSize + growthPerWave × (wave − 1)) × (1 + extraPerPlayer × (players − 1)) × difficulty.
export const WAVE = {
  baseSize: 4,
  growthPerWave: 2,
  extraPerPlayer: 0.5,
  spawnInterval: 0.7,            // s between enemies in wave 1
  spawnIntervalDropPerWave: 0.04,
  minSpawnInterval: 0.25,        // s
  pauseBetweenWaves: 3,          // s after a wave is cleared
  squaresFromWave: 2,
  pentagonsFromWave: 4,
} as const;
