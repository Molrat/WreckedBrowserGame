import type { NeonPolygon } from '@/app/background/NeonPolygon';
import { createNeonPolygon } from '@/app/background/createNeonPolygon';
import { drawNeonPolygon } from '@/app/background/drawNeonPolygon';
import { SESSION_STYLE } from '@/session/ui/sessionStyle';

// The drifting neon polygons behind the menus. Runs only while the menus are visible.
export class NeonBackground {
  private readonly ctx: CanvasRenderingContext2D;
  private polygons: NeonPolygon[] = [];
  private width = 0;
  private height = 0;
  private last = 0;
  private frame = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  start(): void {
    if (this.frame) return;
    this.canvas.hidden = false;
    this.last = performance.now();
    this.frame = requestAnimationFrame(now => this.tick(now));
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.canvas.hidden = true;
  }

  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(40, Math.max(14, (this.width * this.height) / 35000)));
    this.polygons = Array.from({ length: count }, () => createNeonPolygon(this.width, this.height));
  }

  private tick(now: number): void {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const ctx = this.ctx;
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.fillStyle = SESSION_STYLE.background;
    ctx.fillRect(0, 0, this.width, this.height);
    for (const p of this.polygons) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      if (p.x < -p.radius) p.x = this.width + p.radius;
      if (p.x > this.width + p.radius) p.x = -p.radius;
      if (p.y < -p.radius) p.y = this.height + p.radius;
      if (p.y > this.height + p.radius) p.y = -p.radius;
      drawNeonPolygon(ctx, p, now / 1000);
    }
    ctx.globalAlpha = 1;
    this.frame = requestAnimationFrame(next => this.tick(next));
  }
}
