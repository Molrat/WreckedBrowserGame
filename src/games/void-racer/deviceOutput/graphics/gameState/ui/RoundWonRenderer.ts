import { IScreenRenderer } from "@/engine/deviceOutput/graphics/IScreenRenderer";
import type { GameState } from "@/games/void-racer/state/GameState";
import type { IScreenRenderAPI } from "@/engine/deviceOutput/graphics/common/IScreenRenderAPI";
import { NeonTextDrawer } from "@/engine/deviceOutput/graphics/common/NeonTextDrawer";

export class RoundWonRenderer implements IScreenRenderer {
  render(gameState: GameState, draw: IScreenRenderAPI): void {
    if (!gameState.ui.roundWon) return;

    const cx = draw.getWidth() / 2;
    const cy = draw.getHeight() / 2;
    const text = `Player ${gameState.ui.roundWon.winnerName} Won!`;
    const color = gameState.ui.roundWon.winnerColor;

    NeonTextDrawer.drawNeonText(
      draw, text, cx, cy,
      color, '#ffffff',
      'bold 72px Arial, sans-serif',
    );
  }
}
