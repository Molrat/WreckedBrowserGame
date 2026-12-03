import type { NeonPolygon } from '@/app/background/NeonPolygon';

// One glowing polygon outline with a bright core, pulsing over time.
export function drawNeonPolygon(ctx: CanvasRenderingContext2D, p: NeonPolygon, time: number): void {
  ctx.beginPath();
  for (let i = 0; i < p.sides; i++) {
    const a = p.angle + (i / p.sides) * Math.PI * 2;
    const px = p.x + Math.cos(a) * p.radius;
    const py = p.y + Math.sin(a) * p.radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.globalAlpha = 0.45 + 0.35 * Math.sin(time * 1.5 + p.phase);
  ctx.strokeStyle = p.color;
  ctx.shadowColor = p.color;
  ctx.shadowBlur = 18;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.8;
  ctx.globalAlpha *= 0.6;
  ctx.stroke();
}
