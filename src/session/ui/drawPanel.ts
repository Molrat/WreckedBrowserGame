import type { IScreenRenderAPI } from '@/engine/deviceOutput/graphics/common/IScreenRenderAPI';

// A filled rectangle in screen pixels, with an optional border.
export function drawPanel(
  draw: IScreenRenderAPI, x: number, y: number, width: number, height: number,
  fill: string | null, border: string | null = null, borderWidth = 2,
): void {
  draw.drawPolygon({
    shape: [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }],
    position: { x, y },
    orientation: 0,
    fillColor: fill,
    borderColor: border,
    borderWidth,
    depth: 0,
  });
}
