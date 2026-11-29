import { IRenderer } from "@/engine/deviceOutput/graphics/IRenderer";
import type { EngineState } from '@/engine/core/EngineState';
import type { ICameraRenderAPI } from "@/engine/deviceOutput/graphics/common/ICameraRenderAPI";
import { isRenderable } from "@/engine/queries/Renderable/isRenderable";
import { isTextable } from "@/engine/queries/Textable/isTextable";
import type { IRenderable } from "@/engine/queries/Renderable/IRenderable";
import type { ITextable } from "@/engine/queries/Textable/ITextable";

type RenderItem = 
  | { type: 'polygon'; depth: number; entity: IRenderable }
  | { type: 'text'; depth: number; entity: ITextable };

export class DepthSortedRenderer implements IRenderer {
  render(state: EngineState, draw: ICameraRenderAPI): void {

    const items: RenderItem[] = [];

    for (const e of state.entities) {
      if (isRenderable(e)) {
        items.push({ type: 'polygon', depth: e.depth, entity: e });
      }
      if (isTextable(e)) {
        items.push({ type: 'text', depth: e.textDepth, entity: e });
      }
    }

    items.sort((a, b) => a.depth - b.depth);

    for (const item of items) {
      if (item.type === 'polygon') {
        draw.drawPolygon(item.entity);
      } else {
        const pos = {
          x: item.entity.position.x + item.entity.textOffset.x,
          y: item.entity.position.y + item.entity.textOffset.y,
        };
        draw.drawWorldText(item.entity.text, pos, item.entity.textSize, item.entity.textColor);
      }
    }
  }
}
