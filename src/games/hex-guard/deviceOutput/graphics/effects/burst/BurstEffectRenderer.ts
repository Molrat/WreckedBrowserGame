import type { IEffectRenderer } from '@/engine/deviceOutput/graphics/effects/IEffectRenderer';
import type { ICameraRenderAPI } from '@/engine/deviceOutput/graphics/common/ICameraRenderAPI';
import type { GameEvent } from '@/games/hex-guard/events/eventTypes/GameEvent';
import type { BurstEffect } from '@/games/hex-guard/deviceOutput/graphics/effects/burst/BurstEffect';
import { regularPolygon } from '@/games/hex-guard/math/regularPolygon';

const DURATION_MS = 400;
const CORE_HIT_COLOR = '#ff3366';

// A fading ring where an enemy was destroyed or hit the core.
export class BurstEffectRenderer implements IEffectRenderer<GameEvent> {
  private effects: BurstEffect[] = [];

  constructor(private readonly draw: ICameraRenderAPI) {}

  render(events: GameEvent[]): void {
    const now = performance.now();
    this.ingest(events, now);
    for (const effect of this.effects) this.drawEffect(effect, (now - effect.startTime) / effect.duration);
    this.effects = this.effects.filter(effect => now - effect.startTime < effect.duration);
  }

  private ingest(events: GameEvent[], now: number): void {
    for (const event of events) {
      if (event.type === 'EnemyDestroyed') this.add(event.position.x, event.position.y, event.color, event.radius, now);
      if (event.type === 'CoreHit') this.add(event.position.x, event.position.y, CORE_HIT_COLOR, 1.5, now);
    }
  }

  private add(x: number, y: number, color: string, radius: number, now: number): void {
    this.effects.push({ position: { x, y }, color, radius, startTime: now, duration: DURATION_MS });
  }

  private drawEffect(effect: BurstEffect, t: number): void {
    const alpha = Math.round(Math.max(0, 1 - t) * 255).toString(16).padStart(2, '0');
    this.draw.drawPolygon({
      position: effect.position,
      orientation: t,
      shape: regularPolygon(8, effect.radius * (1 + 1.5 * t)),
      fillColor: null,
      borderColor: `${effect.color}${alpha}`,
      borderWidth: 3,
      depth: 0,
    });
  }
}
