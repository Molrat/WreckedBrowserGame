import { PacejkaCoefficients } from "@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/PacejkaCoefficients";

export const CAR_PHYSICS = {
  mass: 700,
  momentOfInertiaRelativeToMass: 2,       // kg·m² (box approximation)
  lengthToFrontAxle: 1.25,    // m from center
  lengthToRearAxle: 1.25,     // m from center
  trackHalfWidth: 0.75,       // m (half of the distance between left and right wheels)
  wheelRadius: 0.3,           // m
  maxSteeringAngle: Math.PI / 6, // rad (30°)

  engineForce: 12000,           // N (AWD)
  brakeForce: 15000,           // N
  tireStiffness: 200000,       // 
  tireMu: 3.5,                 // friction coefficient
  airDragCoefficient: 3.0,     // used with v² - gives ~200 km/h top speed
};

export const PACEJKA_LONGITUDINAL: PacejkaCoefficients = {
  B: 8,    // Stiffness factor
  C: 1.9,  // Shape factor
  E: 0.97, // Curvature factor
};

export const PACEJKA_LATERAL: PacejkaCoefficients = {
  B: 20,    // Stiffness factor
  C: 1.1,  // Shape factor
  E: 0.8,  // Curvature factor
};
