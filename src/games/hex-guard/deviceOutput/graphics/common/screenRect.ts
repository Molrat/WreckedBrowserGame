import type { IRenderable } from '@/engine/queries/Renderable/IRenderable';

// A rectangle in screen pixels (top-left x, y), ready for IScreenRenderAPI.drawPolygon.
export function screenRect(x: number, y: number, w: number, h: number, fill: string | null, border: string | null, borderWidth: number | null): IRenderable {
  return {
    position: { x, y },
    orientation: 0,
    shape: [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }],
    fillColor: fill,
    borderColor: border,
    borderWidth,
    depth: 0,
  };
}
