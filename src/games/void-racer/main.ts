import { Simulation } from '@/engine/core/Simulation';
import { Presentation } from '@/engine/core/Presentation';
import { FrameLoop } from '@/session/runtime/FrameLoop';
import { IdentitySeatRouter } from '@/session/input/IdentitySeatRouter';
import { KeyPressInjector } from '@/engine/deviceInput/keyboardInput/KeyPressInjector';
import type { GameState } from '@/games/void-racer/state/GameState';
import type { GameEvent } from '@/games/void-racer/events/eventTypes/GameEvent';
import type { ISystem } from '@/engine/core/ISystem';
import { runWhen } from '@/engine/core/runWhen';
import { renderWhen } from '@/engine/deviceOutput/graphics/renderWhen';
import { MAX_WEAPONS_PER_CARRIER, MISSILE_HOMING, SPIN_ON_HIT_MULTIPLIER } from '@/games/void-racer/config/weaponConstants';
import type { IRenderer } from '@/engine/deviceOutput/graphics/IRenderer';
import { MovementSystem } from '@/engine/systems/physics/MovementSystem';
import { BoostSystem } from '@/engine/systems/BoostSystem/BoostSystem';
import { DisconnectCheckSystem } from '@/games/void-racer/systems/gamePadSystems/DisconnectCheckSystem';
import { PlayerJoinedEffectRenderer } from '@/games/void-racer/deviceOutput/graphics/effects/PlayerJoinedEffectRenderer';
import { PlayerReadyEffectRenderer } from '@/games/void-racer/deviceOutput/graphics/effects/PlayerReadyEffectRenderer';
import { PlayerDeathEffectRenderer } from '@/games/void-racer/deviceOutput/graphics/effects/deathExplosion/PlayerDeathEffectRenderer';
import { WorldBackgroundRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/world/WorldBackgroundRenderer';
import { DepthSortedRenderer } from '@/engine/deviceOutput/graphics/DepthSortedRenderer';
import { AudioCache } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/AudioCache';
import { StartMenuSoundPlayer } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/StartMenuSoundPlayer';
import { WeaponSoundPlayer } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/WeaponSoundPlayer';
import { GameplaySoundPlayer } from '@/games/void-racer/deviceOutput/audio/eventBasedSounds/GameplaySoundPlayer';
import { ControllersInjector } from '@/engine/deviceInput/controllerInput/ControllersInjector';
import { BrowserGamepadProvider as FourPlayerGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/BrowserGamepadProvider';
import { WebHIDGamepadProvider as EightPlayerGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/WebHIDGamepadProvider/WebHIDGamepadProvider';
import { CombinedGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/CombinedGamepadProvider';
import { StateInitializer } from '@/games/void-racer/state/StateInitializer';
import { SetPreviousButtonsSystem } from '@/engine/systems/gamePadSystems/SetPreviousButtonsSystem';
import { GamepadActionIntentSystem } from '@/games/void-racer/systems/gamePadSystems/GamepadActionIntentSystem';
import { ReconnectControllerRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/ReconnectControllerRenderer';
import { IntroRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/IntroRenderer';
import { StartMenuRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/StartMenuRenderer';
import { SettingsMenuRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/SettingsMenuRenderer';
import { CameraRenderAPI } from '@/engine/deviceOutput/graphics/common/CameraRenderAPI';
import { ScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/ScreenRenderAPI';
import { AspectRatioInjector } from '@/engine/deviceInput/windowInput/AspectRatioInjector';
import { CameraSystem } from '@/engine/systems/camera/CameraSystem';
import { CAMERA_CONSTANTS } from '@/games/void-racer/deviceOutput/config/cameraConstants';
import { StartMenuSystem } from '@/games/void-racer/systems/menuSystems/StartMenuSystem';
import { SettingsMenuSystem } from '@/games/void-racer/systems/menuSystems/SettingsMenuSystem';
import { AssignButtonsToPlayerSystem } from '@/engine/systems/gamePadSystems/AssignButtonsToPlayerSystem';
import { CarControlSystem } from '@/games/void-racer/systems/CarSystems/carControlSystem/CarControlSystem';
import { DriveIntentComputer } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/DriveIntentComputer';
import { CarControlComputer } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/CarControlComputer';
import { HandBrakeIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/handbrakeIntent/HandBrakeIntent';
import { BrakeIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/brakeIntent/BrakeIntent';
import { ThrottleIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/throttleIntent/ThrottleIntent';
import { SteeringIntent } from '@/games/void-racer/systems/CarSystems/carControlSystem/driveIntentComputer/steeringIntent/SteeringIntent';
import { BRAKE_CONTROL, BRAKE_INTENT, HANDBRAKE_CONTROL, HANDBRAKE_INTENT, STEERING_CONTROL, STEERING_INTENT, THROTTLE_CONTROL, THROTTLE_INTENT } from "@/games/void-racer/config/carSteeringConstants";
import { SteeringControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/steeringControl/SteeringControl';
import { ThrottleControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/throttleControl/ThrottleControl';
import { HandbrakeControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/handbrakeControl/HandBrakeControl';
import { BrakeControl } from '@/games/void-racer/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/brakeControl/BrakeControl';
import { DrivingPhysicsSystem } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/DrivingPhysicsSystem';
import { DrivingPhysicsComputer } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/DrivingPhysicsComputer';
import { SimpleLocalWheelForceComputer } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/SimpleLocalWheelForceComputer';
import { PlatformProgressionSystem } from '@/games/void-racer/systems/platformSystems/PlatformProgressionSystem';
import { OffPlatformDamageSystem } from '@/games/void-racer/systems/platformSystems/OffPlatformDamageSystem';
import { PlayerDeathSystem } from '@/games/void-racer/systems/roundSystems/PlayerDeathSystem';
import { RoundStartSystem } from '@/games/void-racer/systems/roundSystems/RoundStartSystem';
import { IntroMenuSystem } from '@/games/void-racer/systems/menuSystems/IntroMenuSystem';
import { InbetweenLevelsMenuSystem } from '@/games/void-racer/systems/menuSystems/InbetweenLevelsMenuSystem';
import { EndOfGameMenuSystem } from '@/games/void-racer/systems/menuSystems/EndOfGameMenuSystem';
import { InbetweenLevelsMenuRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/InbetweenLevelsMenuRenderer';
import { EndOfGameMenuRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/EndOfGameMenuRenderer';
import { PacejkaWheelForceComputer } from '@/games/void-racer/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/PacejkaWheelForceComputer';
import { PACEJKA_LONGITUDINAL, PACEJKA_LATERAL } from '@/games/void-racer/config/carPhysicsConstants';
import { COLLISION_CONFIG } from '@/games/void-racer/config/collisionConstants';
import { SimpleCollisionComputer } from '@/engine/systems/physics/CollisionSystem/simpleCollisionComputer/SimpleCollisionComputer';
import { CollisionSystem } from '@/engine/systems/physics/CollisionSystem/CollisionSystem';
import { WeaponSpawnSystem } from '@/games/void-racer/systems/WeaponSystems/WeaponSpawnSystem/WeaponSpawnSystem';
import { WeaponPickupSystem } from '@/engine/systems/WeaponSystems/WeaponPickupSystem';
import { WeaponDropSystem } from '@/engine/systems/WeaponSystems/WeaponDropSystem';
import { WeaponMountSyncSystem } from '@/engine/systems/WeaponSystems/WeaponMountSyncSystem';
import { AmmoBasedFireSystem } from '@/engine/systems/WeaponSystems/AmmoBasedFireSystem/AmmoBasedFireSystem';
import { ProjectileFactory } from '@/games/void-racer/state/entities/Factories/ProjectileFactories/ProjectileFactory';
import { LifeSpanSystem } from '@/engine/systems/LifeSpanSystem';
import { DamagingCollisionSystem } from '@/engine/systems/WeaponSystems/DamagingCollisionSystem';
import { HomingMissileSystem } from '@/engine/systems/WeaponSystems/HomingMissileSystem';
import { WeaponFireEffectRenderer } from '@/games/void-racer/deviceOutput/graphics/effects/weaponFire/WeaponFireEffectRenderer';
import { FrontWheelEntitySteeringSystem } from '@/games/void-racer/systems/CarSystems/FrontWheelEntitySteeringSystem';
import { CountdownSystem } from '@/games/void-racer/systems/roundSystems/CountdownSystem';
import { CountdownRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/CountdownRenderer';
import { RoundWonRenderer } from '@/games/void-racer/deviceOutput/graphics/gameState/ui/RoundWonRenderer';
import { IContinuousSoundPlayer } from '@/engine/deviceOutput/audio/IContinuousSoundPlayer';
import { MusicPlayer } from '@/games/void-racer/deviceOutput/audio/continuousSounds/MusicPlayer';
import { KinematicMotionSystem } from '@/engine/systems/physics/KinematicMotionSystem';
import { CarouselSpawnSystem } from '@/games/void-racer/systems/platformSystems/CarouselSpawnSystem';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
const cameraRenderAPI = new CameraRenderAPI(ctx);
const screenRenderAPI = new ScreenRenderAPI(ctx);

function resizeCanvasToViewport() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvasToViewport();
window.addEventListener('resize', resizeCanvasToViewport);

const gameState = StateInitializer.createInitialGameState();

// DEVICE INPUT: the input injectors read device input such as controllers and inject into gamestate
const inputInjectors = [
        new ControllersInjector(
            new CombinedGamepadProvider([ // Tries to use WebHID first (8 player support), falls back to browser API
                new EightPlayerGamepadProvider(), // Work in progress!
                new FourPlayerGamepadProvider(),
            ])
        ),
        new AspectRatioInjector(),
        new KeyPressInjector(),
];

const carControlSystem = new CarControlSystem(
    new DriveIntentComputer(
        new BrakeIntent(BRAKE_INTENT), 
        new ThrottleIntent(THROTTLE_INTENT),
        new HandBrakeIntent(HANDBRAKE_INTENT),
        new SteeringIntent(STEERING_INTENT)),
    new CarControlComputer(
        new BrakeControl(BRAKE_CONTROL),
        new ThrottleControl(THROTTLE_CONTROL),
        new HandbrakeControl(HANDBRAKE_CONTROL),
        new SteeringControl(STEERING_CONTROL)
    )
);

// GAMESTATE UPDATE SYSTEMS: systems update gamestate in series and emit events
const pacejkaModel = new PacejkaWheelForceComputer(PACEJKA_LONGITUDINAL, PACEJKA_LATERAL);
const simpleModel = new SimpleLocalWheelForceComputer();
const collisionComputer = new SimpleCollisionComputer(COLLISION_CONFIG);

// Engine systems don't know about menus; the game decides when they are paused.
const isPlaying = (s: GameState) => s.ui.openMenu === null;
const isFighting = (s: GameState) => isPlaying(s) && s.ui.countdown === null;
const whenPlaying = (system: ISystem<GameState, GameEvent>) => runWhen(isPlaying, system);

const systems: ISystem<GameState, GameEvent>[] = [
    new IntroMenuSystem(),
    new StartMenuSystem(),
    new SettingsMenuSystem(),
    new InbetweenLevelsMenuSystem(),
    new EndOfGameMenuSystem(),
    new AssignButtonsToPlayerSystem(),
    new GamepadActionIntentSystem(),
    new DisconnectCheckSystem(),
    new RoundStartSystem(),
    new CountdownSystem(),
    carControlSystem,
    new FrontWheelEntitySteeringSystem(),
    new DrivingPhysicsSystem(new DrivingPhysicsComputer(pacejkaModel)),
    new KinematicMotionSystem(),
    new CollisionSystem(collisionComputer),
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
    new SetPreviousButtonsSystem(),
]

// VIEW SYSTEMS: run once per display frame and only move this client's camera.
const viewSystems: ISystem<GameState, GameEvent>[] = [
    new CameraSystem(CAMERA_CONSTANTS),
];

// DEVICE OUTPUT: Renderers, Effects, SoundPlayers
// DepthSortedRenderer handles both polygons and text, sorted by depth
const gameStateRenderers: IRenderer<GameState>[] = [
    new WorldBackgroundRenderer(),
    renderWhen(isPlaying, new DepthSortedRenderer()),  // platforms (0) → platform text (1) → players (2) → tires (3)
    //new WheelForcesRenderer(),
];

// Screen renderers render in pixel coordinates (no camera projection)
const screenRenderers = [
    new IntroRenderer(),
    new ReconnectControllerRenderer(),
    new StartMenuRenderer(),
    new SettingsMenuRenderer(),
    new InbetweenLevelsMenuRenderer(),
    new EndOfGameMenuRenderer(),
    new RoundWonRenderer(),
    new CountdownRenderer(),
];

// Effect renderers only take events from the bus as input, such as "player joined"
const effectRenderers = [
    new PlayerJoinedEffectRenderer(screenRenderAPI),
    new PlayerReadyEffectRenderer(screenRenderAPI),
    new PlayerDeathEffectRenderer(cameraRenderAPI),
    new WeaponFireEffectRenderer(cameraRenderAPI),
];

// Sound players only take events from the bus as input
const audioCache = new AudioCache();
const soundPlayers = [
    new StartMenuSoundPlayer(audioCache),
    new WeaponSoundPlayer(audioCache),
    new GameplaySoundPlayer(audioCache),
    //new CarSoundPlayer(audioCache),
];
// Continuous sound players
const continuousSoundPlayers: IContinuousSoundPlayer[] = [
    //new CarControlSoundPlayer(audioCache),
    new MusicPlayer(),
];

// The simulation steps the game at a fixed 60 Hz; the presentation draws and plays it once per frame.
// The frame loop owns the clock; until the session layer exists, every gamepad is its own seat.
const simulation = new Simulation<GameState, GameEvent>(systems);
const presentation = new Presentation<GameState, GameEvent>({
    cameraDraw: cameraRenderAPI,
    screenDraw: screenRenderAPI,
    viewSystems,
    renderers: gameStateRenderers,
    screenRenderers,
    effectRenderers,
    soundPlayers,
    continuousSoundPlayers,
});

new FrameLoop(gameState, inputInjectors, new IdentitySeatRouter(), simulation, presentation).start();
