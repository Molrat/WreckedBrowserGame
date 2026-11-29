import type { ISystem } from '@/engine/core/ISystem';
import type { EngineState } from '@/engine/core/EngineState';
import type { EventBus } from '@/engine/core/EventBus';
import { isWithLifeSpan } from "@/engine/queries/WithLifeSpan/isWithLifeSpan";
import { ILifeSpanParams } from "@/engine/queries/WithLifeSpan/ILifeSpanParams";

export class LifeSpanSystem implements ISystem {
  update(state: EngineState, _eventBus: EventBus, dt: number): void {
    const projectiles = state.entities.filter(isWithLifeSpan);
    const toRemove: string[] = [];

    for (const proj of projectiles) {
      proj.lifetime -= dt;
      if (proj.lifetime <= 0) {
        toRemove.push(proj.id);
        continue;
      }
      if (proj.fades) this.updateAlpha(proj);
    }

    if (toRemove.length > 0) {
      state.entities = state.entities.filter(e => !toRemove.includes(e.id));
    }
  }

  private updateAlpha(proj: ILifeSpanParams): void {
    const alpha = Math.max(0, proj.lifetime / proj.maxLifetime);
    if (proj.fillColor && proj.fillColor.startsWith('rgba')) {
      proj.fillColor = proj.fillColor.replace(/[\d.]+\)$/, `${alpha})`);
      return;
    }
    if (proj.fillColor && proj.fillColor.startsWith('#') && proj.fillColor.length === 7) {
      const r = parseInt(proj.fillColor.slice(1, 3), 16);
      const g = parseInt(proj.fillColor.slice(3, 5), 16);
      const b = parseInt(proj.fillColor.slice(5, 7), 16);
      proj.fillColor = `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
}
