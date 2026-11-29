import type { Identifiable } from '@/engine/state/components/Identifiable';
import { IRenderable } from '@/engine/queries/Renderable/IRenderable';

export function isRenderable(e: Identifiable): e is Identifiable & IRenderable {
  return 'shape' in e && 'position' in e && 'orientation' in e && 'fillColor' in e && 'depth' in e;
}
