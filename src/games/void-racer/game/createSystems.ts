import type { GameState } from '@/games/void-racer/state/GameState';
import type { GameEvent } from '@/games/void-racer/events/eventTypes/GameEvent';
import type { ISystem } from '@/engine/core/ISystem';
import { runWhen } from '@/engine/core/runWhen';
import { MAX_WEAPONS_PER_CARRIER, MISSILE_HOMING, SPIN_ON_HIT_MULTIPLIER } from '@/games/void-racer/config/weaponConstants';
import { PACEJKA_LONGITUDINAL, PACEJKA_LATERAL } from '@/games/void-racer/config/carPhysicsConstants';
import { COLLISION_CONFIG } from '@/games/void-racer/config/collisionConstants';
import { MovementSystem } from '@/engine/systems/physics/MovementSystem';
import { BoostSystem } from '@/engine/systems/BoostSystem/BoostSystem';
import { KinematicMotionSystem } from '@/engine/systems/physics/KinematicMotionSystem';
import { CollisionSystem } from '@/engine/systems/physics/CollisionSystem/CollisionSystem';
import { SimpleCollisionComputer } from '@/engine/systems/physics/CollisionSystem/simpleCollisionComputer/SimpleCollisionComputer';
import { AssignButtonsToPlayerSystem } from '@/engine/systems/gamePadSystems/AssignButtonsToPlayerSystem';
import { SetPreviousButtonsSystem } from '@/engine/systems/gamePadSystems/SetPreviousButtonsSystem';
import { WeaponPickupSystem } from '@/engine/systems/WeaponSystems/WeaponPickupSystem';
import { WeaponDropSystem } from '@/engine/systems/WeaponSystems/WeaponDropSystem';
import { WeaponMountSyncSystem } from '@/engine/systems/WeaponSystems/WeaponMountSyncSystem';
import { AmmoBasedFireSystem } from '@/engine/systems/WeaponSystems/AmmoBasedFireSystem/AmmoBasedFireSystem';
import { HomingMissileSystem } from '@/engine/systems/WeaponSystems/HomingMissileSystem';
import { DamagingCollisionSystem } from '@/engine/systems/WeaponSystems/DamagingCollisionSystem';
import { LifeSpanSystem } from '@/engine/systems/LifeSpanSystem';
import { InbetweenLevelsMenuSystem } from '@/games/void-racer/systems/menuSystems/InbetweenLevelsMenuSystem';
import { EndOfGameMenuSystem } from '@/games/void-racer/systems/menuSystems/EndOfGameMenuSystem';
import { GamepadActionIntentSystem } from '@/games/void-racer/systems/gamePadSystems/GamepadActionIntentSystem';
import { MenuTransitionSystem } from '@/games/void-racer/systems/roundSystems/MenuTransitionSystem';
import { RoundStartSystem } from '@/games/void-racer/systems/roundSystems/RoundStartSystem';
import { CountdownSystem } from '@/games/void-racer/systems/roundSystems/CountdownSystem';
import { PlayerDeathSystem } from '@/games/void-racer/systems/roundSystems/PlayerDeathSystem';
import { FrontWheelEntitySteeringSystem } from '@/games/void-racer/systems/CarSystems/FrontWheelEntitySteeringSystem';
import { DrivingPhysicsSystem } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/DrivingPhysicsSystem';
import { DrivingPhysicsComputer } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/DrivingPhysicsComputer';
import { PacejkaWheelForceComputer } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/PacejkaWheelForceComputer';
import { WeaponSpawnSystem } from '@/games/void-racer/systems/WeaponSystems/WeaponSpawnSystem/WeaponSpawnSystem';
import { ProjectileFactory } from '@/games/void-racer/state/entities/Factories/ProjectileFactories/ProjectileFactory';
import { PlatformProgressionSystem } from '@/games/void-racer/systems/platformSystems/PlatformProgressionSystem';
import { CarouselSpawnSystem } from '@/games/void-racer/systems/platformSystems/CarouselSpawnSystem';
import { OffPlatformDamageSystem } from '@/games/void-racer/systems/platformSystems/OffPlatformDamageSystem';
import { createCarControlSystem } from '@/games/void-racer/game/createCarControlSystem';

type System = ISystem<GameState, GameEvent>;
const isPlaying = (s: GameState) => s.ui.openMenu === null;
const isFighting = (s: GameState) => isPlaying(s) && s.ui.countdown === null;
const whenPlaying = (system: System) => runWhen(isPlaying, system);

// Every system of Void Racer, in the order they run each step.
export function createSystems(): System[] {
  return [
    new InbetweenLevelsMenuSystem(),
    new EndOfGameMenuSystem(),
    new AssignButtonsToPlayerSystem(),
    new GamepadActionIntentSystem(),
    new MenuTransitionSystem(),
    new RoundStartSystem(),
    new CountdownSystem(),
    createCarControlSystem(),
    new FrontWheelEntitySteeringSystem(),
    new DrivingPhysicsSystem(new DrivingPhysicsComputer(new PacejkaWheelForceComputer(PACEJKA_LONGITUDINAL, PACEJKA_LATERAL))),
    new KinematicMotionSystem(),
    new CollisionSystem(new SimpleCollisionComputer(COLLISION_CONFIG)),
    whenPlaying(new BoostSystem()),
    new MovementSystem(),
    new WeaponSpawnSystem(),
    whenPlaying(new WeaponPickupSystem(MAX_WEAPONS_PER_CARRIER)),
    whenPlaying(new WeaponDropSystem()),
    whenPlaying(new WeaponMountSyncSystem()),
    runWhen(isFighting, new AmmoBasedFireSystem(new ProjectileFactory())),
    whenPlaying(new HomingMissileSystem(MISSILE_HOMING)),
    whenPlaying(new LifeSpanSystem()),
    whenPlaying(new DamagingCollisionSystem(SPIN_ON_HIT_MULTIPLIER)),
    new PlatformProgressionSystem(),
    new CarouselSpawnSystem(),
    new OffPlatformDamageSystem(),
    new PlayerDeathSystem(),
    new SetPreviousButtonsSystem(),   // always last
  ];
}
