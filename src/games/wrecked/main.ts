import { GameLoop } from '@/engine/core/GameLoop';
import { EventQueue } from '@/engine/core/EventBus';
import type { GameState } from '@/games/wrecked/state/GameState';
import type { GameEvent } from '@/games/wrecked/events/eventTypes/GameEvent';
import type { ISystem } from '@/engine/core/ISystem';
import { runWhen } from '@/engine/core/runWhen';
import { renderWhen } from '@/engine/deviceOutput/graphics/renderWhen';
import { MAX_WEAPONS_PER_CARRIER, MISSILE_HOMING, SPIN_ON_HIT_MULTIPLIER } from '@/games/wrecked/config/weaponConstants';
import type { IRenderer } from '@/engine/deviceOutput/graphics/IRenderer';
import { MovementSystem } from '@/engine/systems/physics/MovementSystem';
import { BoostSystem } from '@/engine/systems/BoostSystem/BoostSystem';
import { DisconnectCheckSystem } from '@/games/wrecked/systems/gamePadSystems/DisconnectCheckSystem';
import { PlayerJoinedEffectRenderer } from '@/games/wrecked/deviceOutput/graphics/effects/PlayerJoinedEffectRenderer';
import { PlayerReadyEffectRenderer } from '@/games/wrecked/deviceOutput/graphics/effects/PlayerReadyEffectRenderer';
import { PlayerDeathEffectRenderer } from '@/games/wrecked/deviceOutput/graphics/effects/deathExplosion/PlayerDeathEffectRenderer';
import { WorldBackgroundRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/world/WorldBackgroundRenderer';
import { DepthSortedRenderer } from '@/engine/deviceOutput/graphics/DepthSortedRenderer';
import { AudioCache } from '@/games/wrecked/deviceOutput/audio/eventBasedSounds/AudioCache';
import { StartMenuSoundPlayer } from '@/games/wrecked/deviceOutput/audio/eventBasedSounds/StartMenuSoundPlayer';
import { WeaponSoundPlayer } from '@/games/wrecked/deviceOutput/audio/eventBasedSounds/WeaponSoundPlayer';
import { GameplaySoundPlayer } from '@/games/wrecked/deviceOutput/audio/eventBasedSounds/GameplaySoundPlayer';
import { ControllersInjector } from '@/engine/deviceInput/controllerInput/ControllersInjector';
import { BrowserGamepadProvider as FourPlayerGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/BrowserGamepadProvider';
import { WebHIDGamepadProvider as EightPlayerGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/WebHIDGamepadProvider/WebHIDGamepadProvider';
import { CombinedGamepadProvider } from '@/engine/deviceInput/controllerInput/controllerProviders/CombinedGamepadProvider';
import { StateInitializer } from '@/games/wrecked/state/StateInitializer';
import { SetPreviousButtonsSystem } from '@/engine/systems/gamePadSystems/SetPreviousButtonsSystem';
import { GamepadActionIntentSystem } from '@/games/wrecked/systems/gamePadSystems/GamepadActionIntentSystem';
import { ReconnectControllerRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/ReconnectControllerRenderer';
import { IntroRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/IntroRenderer';
import { StartMenuRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/StartMenuRenderer';
import { SettingsMenuRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/SettingsMenuRenderer';
import { CameraRenderAPI } from '@/engine/deviceOutput/graphics/common/CameraRenderAPI';
import { ScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/ScreenRenderAPI';
import { AspectRatioInjector } from '@/engine/deviceInput/windowInput/AspectRatioInjector';
import { CameraSystem } from '@/engine/systems/camera/CameraSystem';
import { CAMERA_CONSTANTS } from '@/games/wrecked/deviceOutput/config/cameraConstants';
import { StartMenuSystem } from '@/games/wrecked/systems/menuSystems/StartMenuSystem';
import { ListMenuSystem } from '@/engine/ui/menu/ListMenuSystem';
import { SETTINGS_MENU } from '@/games/wrecked/ui/settingsMenu';
import { AssignButtonsToPlayerSystem } from '@/engine/systems/gamePadSystems/AssignButtonsToPlayerSystem';
import { CarControlSystem } from '@/games/wrecked/systems/CarSystems/carControlSystem/CarControlSystem';
import { DriveIntentComputer } from '@/games/wrecked/systems/CarSystems/carControlSystem/driveIntentComputer/DriveIntentComputer';
import { CarControlComputer } from '@/games/wrecked/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/CarControlComputer';
import { HandBrakeIntent } from '@/games/wrecked/systems/CarSystems/carControlSystem/driveIntentComputer/handbrakeIntent/HandBrakeIntent';
import { BrakeIntent } from '@/games/wrecked/systems/CarSystems/carControlSystem/driveIntentComputer/brakeIntent/BrakeIntent';
import { ThrottleIntent } from '@/games/wrecked/systems/CarSystems/carControlSystem/driveIntentComputer/throttleIntent/ThrottleIntent';
import { SteeringIntent } from '@/games/wrecked/systems/CarSystems/carControlSystem/driveIntentComputer/steeringIntent/SteeringIntent';
import { BRAKE_CONTROL, BRAKE_INTENT, HANDBRAKE_CONTROL, HANDBRAKE_INTENT, STEERING_CONTROL, STEERING_INTENT, THROTTLE_CONTROL, THROTTLE_INTENT } from "@/games/wrecked/config/carSteeringConstants";
import { SteeringControl } from '@/games/wrecked/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/steeringControl/SteeringControl';
import { ThrottleControl } from '@/games/wrecked/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/throttleControl/ThrottleControl';
import { HandbrakeControl } from '@/games/wrecked/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/handbrakeControl/HandBrakeControl';
import { BrakeControl } from '@/games/wrecked/systems/CarSystems/carControlSystem/drivIntentToCarStateComputer/brakeControl/BrakeControl';
import { DrivingPhysicsSystem } from '@/games/wrecked/systems/CarSystems/drivingPhysicsSystem/DrivingPhysicsSystem';
import { DrivingPhysicsComputer } from '@/games/wrecked/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/DrivingPhysicsComputer';
import { SimpleLocalWheelForceComputer } from '@/games/wrecked/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/SimpleLocalWheelForceComputer';
import { PlatformProgressionSystem } from '@/games/wrecked/systems/platformSystems/PlatformProgressionSystem';
import { OffPlatformDamageSystem } from '@/games/wrecked/systems/platformSystems/OffPlatformDamageSystem';
import { PlayerDeathSystem } from '@/games/wrecked/systems/roundSystems/PlayerDeathSystem';
import { RoundStartSystem } from '@/games/wrecked/systems/roundSystems/RoundStartSystem';
import { IntroMenuSystem } from '@/games/wrecked/systems/menuSystems/IntroMenuSystem';
import { InbetweenLevelsMenuSystem } from '@/games/wrecked/systems/menuSystems/InbetweenLevelsMenuSystem';
import { EndOfGameMenuSystem } from '@/games/wrecked/systems/menuSystems/EndOfGameMenuSystem';
import { InbetweenLevelsMenuRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/InbetweenLevelsMenuRenderer';
import { EndOfGameMenuRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/EndOfGameMenuRenderer';
import { PacejkaWheelForceComputer } from '@/games/wrecked/systems/CarSystems/drivingPhysicsSystem/drivingPhysicsComputer/wheelForce/PacejkaWheelForceComputer';
import { PACEJKA_LONGITUDINAL, PACEJKA_LATERAL } from '@/games/wrecked/config/carPhysicsConstants';
import { COLLISION_CONFIG } from '@/games/wrecked/config/collisionConstants';
import { SimpleCollisionComputer } from '@/engine/systems/physics/CollisionSystem/simpleCollisionComputer/SimpleCollisionComputer';
import { CollisionSystem } from '@/engine/systems/physics/CollisionSystem/CollisionSystem';
import { WeaponSpawnSystem } from '@/games/wrecked/systems/WeaponSystems/WeaponSpawnSystem/WeaponSpawnSystem';
import { WeaponPickupSystem } from '@/engine/systems/WeaponSystems/WeaponPickupSystem';
import { WeaponDropSystem } from '@/engine/systems/WeaponSystems/WeaponDropSystem';
import { WeaponMountSyncSystem } from '@/engine/systems/WeaponSystems/WeaponMountSyncSystem';
import { AmmoBasedFireSystem } from '@/engine/systems/WeaponSystems/AmmoBasedFireSystem/AmmoBasedFireSystem';
import { ProjectileFactory } from '@/games/wrecked/state/entities/Factories/ProjectileFactories/ProjectileFactory';
import { LifeSpanSystem } from '@/engine/systems/LifeSpanSystem';
import { DamagingCollisionSystem } from '@/engine/systems/WeaponSystems/DamagingCollisionSystem';
import { HomingMissileSystem } from '@/engine/systems/WeaponSystems/HomingMissileSystem';
import { WeaponFireEffectRenderer } from '@/games/wrecked/deviceOutput/graphics/effects/weaponFire/WeaponFireEffectRenderer';
import { FrontWheelEntitySteeringSystem } from '@/games/wrecked/systems/CarSystems/FrontWheelEntitySteeringSystem';
import { CountdownSystem } from '@/games/wrecked/systems/roundSystems/CountdownSystem';
import { CountdownRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/CountdownRenderer';
import { RoundWonRenderer } from '@/games/wrecked/deviceOutput/graphics/gameState/ui/RoundWonRenderer';
import { IContinuousSoundPlayer } from '@/engine/deviceOutput/audio/IContinuousSoundPlayer';
import { MusicPlayer } from '@/games/wrecked/deviceOutput/audio/continuousSounds/MusicPlayer';
import { KinematicMotionSystem } from '@/engine/systems/physics/KinematicMotionSystem';
import { CarouselSpawnSystem } from '@/games/wrecked/systems/platformSystems/CarouselSpawnSystem';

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

// EVENTS: Effects and sounds are triggered by events emitted during game update to the bus.
const eventBus = new EventQueue<GameEvent>();

// DEVICE INPUT: the input injectors read device input such as controllers and inject into gamestate
const inputInjectors = [
        new ControllersInjector(
            new CombinedGamepadProvider([ // Tries to use WebHID first (8 player support), falls back to browser API
                new EightPlayerGamepadProvider(), // Work in progress!
                new FourPlayerGamepadProvider(),
            ])
        ),
        new AspectRatioInjector(),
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
    new ListMenuSystem(SETTINGS_MENU),
    new InbetweenLevelsMenuSystem(),
    new EndOfGameMenuSystem(),
    new AssignButtonsToPlayerSystem(),
    new GamepadActionIntentSystem(),
    new DisconnectCheckSystem(),
    new RoundStartSystem(),
    new CountdownSystem(),
    new CameraSystem(CAMERA_CONSTANTS),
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

// Game loop triggers each frame: input injection -> gamestate update ->gamestate rendering -> effect rendering -> sound playing 
const loop = new GameLoop<GameState, GameEvent>(
    cameraRenderAPI,
    screenRenderAPI,
    gameState, 
    eventBus, 
    inputInjectors, 
    systems, 
    gameStateRenderers,
    screenRenderers, 
    effectRenderers, 
    soundPlayers,
    continuousSoundPlayers);

loop.start();
