export type EnemyTuning = {
  sides: number;
  radius: number;       // m, corner radius (also the hit radius)
  health: number;
  speed: number;        // m/s at Normal difficulty
  coreDamage: number;   // core health lost when it reaches the core
  color: string;
};
