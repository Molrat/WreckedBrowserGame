import type { IScreenRenderAPI } from "@/engine/deviceOutput/graphics/common/IScreenRenderAPI";
import type { GameState } from "@/games/void-racer/state/GameState";
import { NeonTextDrawer } from "@/engine/deviceOutput/graphics/common/NeonTextDrawer";
import { ListMenuDrawer } from "@/engine/ui/menu/ListMenuDrawer";
import { SETTINGS_MENU } from "@/games/void-racer/ui/settingsMenu";

export class SettingsToggleDrawer {
    static draw(api: IScreenRenderAPI, state: GameState, x: number, y: number): void {
        NeonTextDrawer.drawNeonText(api, 'SETTINGS', x, y, '#ffffff', '#00ffff', 'bold 22px Arial, sans-serif', 8, 5, 3);

        const bottom = ListMenuDrawer.draw(api, state, SETTINGS_MENU, x, y + 50);

        api.drawCenteredText('[↑/↓] navigate   [✕] toggle', { x, y: bottom + 8 }, '#bbbbdd', '16px Arial, sans-serif');
    }
}
