import type { IScreenRenderAPI } from "@/engine/deviceOutput/graphics/common/IScreenRenderAPI";
import type { GameState } from "@/games/void-racer/state/GameState";
import { NeonTextDrawer } from "@/engine/deviceOutput/graphics/common/NeonTextDrawer";

export class SettingsToggleDrawer {
    static draw(api: IScreenRenderAPI, state: GameState, x: number, y: number): void {
        NeonTextDrawer.drawNeonText(api, 'SETTINGS', x, y, '#ffffff', '#00ffff', 'bold 22px Arial, sans-serif', 8, 5, 3);

        const toggleY = y + 50;
        const isSelected = state.ui.settingsMenu.selectedIndex === 0;
        const isOn = state.settings.carouselEnabled;
        const glow = isOn ? '#ff69b4' : '#888899';
        const prefix = isSelected ? '▸ ' : '  ';
        const label = `${prefix}CAROUSEL: ${isOn ? 'ON' : 'OFF'}`;

        NeonTextDrawer.drawNeonText(api, label, x, toggleY, '#ffffff', glow, 'bold 18px Arial, sans-serif', 6, 3, 2);

        api.drawCenteredText('[↑/↓] navigate   [✕] toggle', { x, y: toggleY + 40 }, '#bbbbdd', '16px Arial, sans-serif');
    }
}
