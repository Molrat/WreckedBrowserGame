import { Identifiable } from '@/engine/state/components/Identifiable';
import { IPlayer } from '@/games/wrecked/queries/Player/IPlayer';

export function isPlayer(e: Identifiable): e is IPlayer {
  return 'controllerId' in e && 'health' in e && 'score' in e;
}
