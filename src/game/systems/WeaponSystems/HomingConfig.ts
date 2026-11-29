export type HomingConfig = {
  homingForce: number;       // N, sideways steering force toward the target
  thrustForce: number;       // N, forward thrust
  range: number;             // m, max lock-on distance
  fieldOfView: number;       // rad, full cone angle in which targets are seen
  activationDelay: number;   // s after launch before homing starts
};
