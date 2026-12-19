/** Night-time lighting: an ambient tint with additive warm light blooms. */
import { glowSprite } from '../props/common';
import type { Light } from './world';

export interface Ambient {
  /** 'rgba(r,g,b,a)' darkness painted over the scene, or null for daytime */
  tint: string | null;
  /** strength of the light blooms */
  bloom: number;
}

/** One soft blob per colour; it is scaled to whatever radius a light needs. */
const GLOW_R = 32;
const glowCache = new Map<string, HTMLCanvasElement>();

function glow(color: string): HTMLCanvasElement {
  let g = glowCache.get(color);
  if (!g) {
    g = glowSprite(GLOW_R, color, 0.55);
    glowCache.set(color, g);
  }
  return g;
}

let tintCanvas: HTMLCanvasElement | null = null;

export function drawLighting(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  camX: number,
  camY: number,
  ambient: Ambient,
  lights: readonly Light[],
  time: number,
): void {
  if (ambient.tint) {
    if (!tintCanvas) tintCanvas = document.createElement('canvas');
    if (tintCanvas.width !== viewW || tintCanvas.height !== viewH) {
      tintCanvas.width = viewW;
      tintCanvas.height = viewH;
    }
    const t = tintCanvas.getContext('2d')!;
    t.globalCompositeOperation = 'source-over';
    t.clearRect(0, 0, viewW, viewH);
    t.fillStyle = ambient.tint;
    t.fillRect(0, 0, viewW, viewH);
    // punch soft holes where the lights are so the ground reads as lit
    t.globalCompositeOperation = 'destination-out';
    for (const l of lights) {
      const x = Math.round(l.x - camX);
      const y = Math.round(l.y - camY);
      const r = l.r * 1.5;
      if (x < -r || y < -r || x > viewW + r || y > viewH + r) continue;
      // the hole the light punches wavers with the flame
      const rr = r * (1 + Math.sin(time * (7 + (l.x % 5)) + l.x) * 0.09 * l.flicker);
      t.globalAlpha = 0.8;
      t.drawImage(glow('#000000'), Math.round(x - rr), Math.round(y - rr), Math.round(rr * 2), Math.round(rr * 2));
    }
    t.globalAlpha = 1;
    ctx.drawImage(tintCanvas, 0, 0);
  }

  if (ambient.bloom > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of lights) {
      const x = Math.round(l.x - camX);
      const y = Math.round(l.y - camY);
      // each light breathes: the radius wavers slowly and the brightness flutters fast
      const r = Math.round(l.r * (1 + Math.sin(time * (6 + (l.y % 7)) + l.x * 0.7) * 0.07 * l.flicker));
      if (x < -r || y < -r || x > viewW + r || y > viewH + r) continue;
      const flutter = 0.6 + 0.4 * Math.sin(time * (9 + (l.x % 4)) + l.x) * Math.sin(time * 3.1 + l.y);
      ctx.globalAlpha = Math.max(0, Math.min(1, ambient.bloom * (0.55 + 0.35 * l.flicker * flutter)));
      ctx.drawImage(glow(l.color), x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
  }
}

let vignette: HTMLCanvasElement | null = null;
let vignetteKey = '';

/** Soft dark corners to keep the focus on the middle of the screen. */
export function drawVignette(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, strength: number): void {
  const key = `${viewW}x${viewH}:${strength}`;
  if (!vignette || vignetteKey !== key) {
    vignette = document.createElement('canvas');
    vignette.width = viewW;
    vignette.height = viewH;
    vignetteKey = key;
    const c = vignette.getContext('2d')!;
    const g = c.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.35, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.75);
    g.addColorStop(0, 'rgba(20,10,30,0)');
    g.addColorStop(1, `rgba(20,10,30,${strength})`);
    c.fillStyle = g;
    c.fillRect(0, 0, viewW, viewH);
  }
  ctx.drawImage(vignette, 0, 0);
}
