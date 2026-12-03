import type { Identifiable } from '@/engine/state/components/Identifiable';
import type { ICore } from '@/games/hex-guard/queries/Core/ICore';

export function isCore(e: Identifiable): e is ICore {
  return 'shape' in e && 'health' in e && 'hitRadius' in e && 'hexCore' in e;
}
