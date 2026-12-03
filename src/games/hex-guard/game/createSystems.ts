import type { GameState } from '@/games/hex-guard/state/GameState';
import type { ISystem } from '@/games/hex-guard/systems/ISystem';
import { runWhen } from '@/engine/core/runWhen';
import { AssignButtonsToPlayerSystem } from '@/engine/systems/gamePadSystems/AssignButtonsToPlayerSystem';
import { SetPreviousButtonsSystem } from '@/engine/systems/gamePadSystems/SetPreviousButtonsSystem';
import { MovementSystem } from '@/engine/systems/physics/MovementSystem';
import { LifeSpanSystem } from '@/engine/systems/LifeSpanSystem';
import { ResultsAcknowledgeSystem } from '@/games/hex-guard/systems/match/ResultsAcknowledgeSystem';
import { CoreDestroyedSystem } from '@/games/hex-guard/systems/match/CoreDestroyedSystem';
import { ShipControlSystem } from '@/games/hex-guard/systems/ships/ShipControlSystem';
import { ShipFireSystem } from '@/games/hex-guard/systems/ships/ShipFireSystem';
import { ArenaBoundsSystem } from '@/games/hex-guard/systems/ships/ArenaBoundsSystem';
import { WaveSystem } from '@/games/hex-guard/systems/waves/WaveSystem';
import { EnemySteeringSystem } from '@/games/hex-guard/systems/enemies/EnemySteeringSystem';
import { BulletHitSystem } from '@/games/hex-guard/systems/combat/BulletHitSystem';
import { CoreDamageSystem } from '@/games/hex-guard/systems/combat/CoreDamageSystem';

const isPlaying = (s: GameState) => s.phase === 'playing';
const whenPlaying = (system: ISystem) => runWhen(isPlaying, system);

// Every system of Hex Guard, in the order they run each step. The world freezes behind the results screen.
export function createSystems(): ISystem[] {
  return [
    new AssignButtonsToPlayerSystem(),
    new ResultsAcknowledgeSystem(),
    whenPlaying(new ShipControlSystem()),
    whenPlaying(new ShipFireSystem()),
    whenPlaying(new WaveSystem()),
    whenPlaying(new EnemySteeringSystem()),
    whenPlaying(new MovementSystem()),
    whenPlaying(new ArenaBoundsSystem()),
    whenPlaying(new LifeSpanSystem()),
    whenPlaying(new BulletHitSystem()),
    whenPlaying(new CoreDamageSystem()),
    new CoreDestroyedSystem(),
    new SetPreviousButtonsSystem(),   // always last
  ];
}
