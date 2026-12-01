import menuMusicUrl from '@/games/void-racer/assets/music/menu/Brave Space Explorers.mp3';

// ---------- Neon polygon background ----------

const COLORS = ['#00ffff', '#ff00ff', '#39ff14', '#ffe600', '#ff3c78', '#7d5cff'];

interface NeonPolygon {
  x: number; y: number; vx: number; vy: number;
  radius: number; sides: number;
  angle: number; spin: number;
  color: string;
  phase: number;
}

const canvas = document.getElementById('bg') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
let width = 0;
let height = 0;
let polygons: NeonPolygon[] = [];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function createPolygon(): NeonPolygon {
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

function resize(): void {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(Math.min(40, Math.max(14, (width * height) / 35000)));
  polygons = Array.from({ length: count }, createPolygon);
}

function drawPolygon(p: NeonPolygon, time: number): void {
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
  // Bright core pass for the neon-tube look.
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.8;
  ctx.globalAlpha *= 0.6;
  ctx.stroke();
}

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#07040f';
  ctx.fillRect(0, 0, width, height);

  for (const p of polygons) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.spin * dt;
    // Wrap around the screen edges.
    if (p.x < -p.radius) p.x = width + p.radius;
    if (p.x > width + p.radius) p.x = -p.radius;
    if (p.y < -p.radius) p.y = height + p.radius;
    if (p.y > height + p.radius) p.y = -p.radius;
    drawPolygon(p, time);
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);

// ---------- Menu music ----------

const MUSIC_VOLUME = 0.4;
const FADE_IN_MS = 2000;
// Shared with Void Racer so its menu music continues where the home page left off.
const MUSIC_TIME_KEY = 'polygoniac.menuMusicTime';

const music = new Audio(menuMusicUrl);
music.loop = true;
music.volume = 0;

const savedTime = Number(sessionStorage.getItem(MUSIC_TIME_KEY));
if (savedTime > 0) {
  music.addEventListener('loadedmetadata', () => { music.currentTime = savedTime; }, { once: true });
}

function fadeIn(): void {
  const start = performance.now();
  const step = (now: number) => {
    music.volume = Math.min(MUSIC_VOLUME, ((now - start) / FADE_IN_MS) * MUSIC_VOLUME);
    if (music.volume < MUSIC_VOLUME) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const GESTURES = ['click', 'keydown', 'touchstart', 'pointerdown'] as const;

function startMusic(): void {
  music.play().then(() => {
    fadeIn();
    for (const evt of GESTURES) window.removeEventListener(evt, startMusic);
  }).catch(() => { /* autoplay blocked: wait for the first gesture */ });
}

for (const evt of GESTURES) window.addEventListener(evt, startMusic);
startMusic();

window.addEventListener('pagehide', () => {
  if (!music.paused) sessionStorage.setItem(MUSIC_TIME_KEY, String(music.currentTime));
});
