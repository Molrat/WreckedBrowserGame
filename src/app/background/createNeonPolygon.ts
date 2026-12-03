import type { NeonPolygon } from '@/app/background/NeonPolygon';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

const COLORS = [SESSION_STYLE.accent, SESSION_STYLE.accentAlt, SESSION_STYLE.good, SESSION_STYLE.warn, '#ff3c78', '#7d5cff'];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

// A drifting, spinning outline somewhere on a screen of this size.
export function createNeonPolygon(width: number, height: number): NeonPolygon {
  const speed = rand(10, 45);
  const dir = rand(0, Math.PI * 2);
  return {
    x: rand(0, width), y: rand(0, height),
    vx: Math.cos(dir) * speed, vy: Math.sin(dir) * speed,
    radius: rand(25, 110),
    sides: Math.floor(rand(3, 8)),
    angle: rand(0, Math.PI * 2),
    spin: rand(-0.5, 0.5),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    phase: rand(0, Math.PI * 2),
  };
}
