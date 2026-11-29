import type { EngineState } from "@/engine/core/EngineState";
import type { AnyEvent } from "@/engine/core/EngineEvent";
import type { IScreenRenderAPI } from "@/engine/deviceOutput/graphics/common/IScreenRenderAPI";
import { NeonTextDrawer } from "@/engine/deviceOutput/graphics/common/NeonTextDrawer";
import type { ListMenu } from "@/engine/ui/menu/ListMenu";

export type ListMenuStyle = {
  font: string;
  lineHeight: number;
  textColor: string;
  glowColor: string;
  selectedPrefix: string;
  unselectedPrefix: string;
  // Neon glow blur radii: outer, middle, inner.
  glow: [number, number, number];
};

export const DEFAULT_LIST_MENU_STYLE: ListMenuStyle = {
  font: 'bold 18px Arial, sans-serif',
  lineHeight: 32,
  textColor: '#ffffff',
  glowColor: '#00ffff',
  selectedPrefix: '▸ ',
  unselectedPrefix: '  ',
  glow: [6, 3, 2],
};

// Draws a ListMenu in screen pixels, one item per line, centered on x, starting at y.
// Returns the y just below the last item, for placing help text underneath.
export class ListMenuDrawer {
  static draw<S extends EngineState, E extends AnyEvent>(
    api: IScreenRenderAPI,
    state: S,
    menu: ListMenu<S, E>,
    x: number,
    y: number,
    style: Partial<ListMenuStyle> = {},
  ): number {
    const s = { ...DEFAULT_LIST_MENU_STYLE, ...style };
    const selected = menu.cursor(state).selectedIndex;
    menu.items.forEach((item, i) => {
      const prefix = i === selected ? s.selectedPrefix : s.unselectedPrefix;
      const glow = item.color?.(state) ?? s.glowColor;
      NeonTextDrawer.drawNeonText(api, prefix + item.label(state), x, y + i * s.lineHeight, s.textColor, glow, s.font, ...s.glow);
    });
    return y + menu.items.length * s.lineHeight;
  }
}
