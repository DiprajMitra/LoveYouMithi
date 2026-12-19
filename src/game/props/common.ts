/** Shared drawing helpers for props. */
import { Pix, rng } from '../core/pix';
import { PAL } from '../core/palette';
import { drawText, textWidth } from '../core/font';

export const BULBS = ['#ffd86b', '#ff8fa3', '#8fe3ff', '#b9f27c', '#ffb62e'] as const;

/** A sagging string of coloured bulbs from (x0,y0) to (x1,y1). */
export function lightString(
  p: Pix,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  sag: number,
  frame: number,
  cols: readonly string[] = BULBS,
  every = 5,
): void {
  const len = Math.max(1, Math.abs(x1 - x0));
  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag);
    p.px(x0 + i, y, '#3a2f3f');
    if (i % every === Math.floor(every / 2)) {
      const idx = Math.floor(i / every);
      const c = cols[idx % cols.length];
      const lit = (idx + frame) % 2 === 0;
      p.px(x0 + i, y + 1, c);
      p.px(x0 + i, y + 2, lit ? '#fffbe0' : c);
      if (lit) p.px(x0 + i, y + 3, c);
    }
  }
}

/** Marigold garland (alternating orange/yellow puffs). */
export function garland(p: Pix, x0: number, y0: number, x1: number, y1: number, sag: number, deep = false): void {
  const len = Math.max(1, Math.abs(x1 - x0));
  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag);
    const c = deep ? (i % 3 === 0 ? '#c73a1a' : PAL.marigoldDeep) : i % 2 === 0 ? PAL.marigold : '#ffd86b';
    p.px(x0 + i, y, c);
    if (i % 2 === 0) p.px(x0 + i, y + 1, i % 4 === 0 ? '#fff0b0' : PAL.marigoldDeep);
  }
}

export interface StallOpts {
  w: number;
  h: number;
  awning: readonly [string, string];
  body?: string;
  sign?: string;
  signColor?: string;
  /** goods drawn on the counter */
  goods?: 'fuchka' | 'cha' | 'toys' | 'sweets' | 'none';
  frame: number;
}

/** A mela stall: striped awning, wooden counter, hanging sign. */
export function stall(p: Pix, o: StallOpts): void {
  const { w, h } = o;
  const body = o.body ?? '#b98352';
  const counterY = h - 12;
  // posts
  p.rect(2, 10, 2, h - 10, PAL.woodDark);
  p.rect(w - 4, 10, 2, h - 10, PAL.woodDark);
  // back panel
  p.rect(4, 12, w - 8, counterY - 12, '#5a3a2c');
  p.rect(4, 12, w - 8, 2, '#3a241c');
  // counter
  p.rect(1, counterY, w - 2, 3, PAL.woodLight);
  p.hline(1, counterY, w - 2, '#e0b07a');
  p.rect(2, counterY + 3, w - 4, h - counterY - 3, body);
  p.hline(2, h - 1, w - 4, PAL.woodDark);
  for (let x = 6; x < w - 4; x += 8) p.vline(x, counterY + 4, h - counterY - 5, PAL.woodDark);
  // awning
  const aw = 12;
  for (let x = 0; x < w; x++) {
    const stripe = Math.floor(x / 4) % 2 === 0;
    const c = stripe ? o.awning[0] : o.awning[1];
    p.vline(x, 0, aw - 3, c);
    if (x % 4 === 3) p.vline(x, 0, aw - 3, 'rgba(0,0,0,0.12)');
    // scalloped edge
    const sc = x % 4;
    const drop = sc === 0 || sc === 3 ? 1 : 2;
    p.vline(x, aw - 3, drop + 1, stripe ? o.awning[1] : o.awning[0]);
  }
  p.hline(0, 0, w, 'rgba(255,255,255,0.35)');
  // sign
  if (o.sign) {
    const tw = textWidth(o.sign);
    const sx = Math.round((w - tw - 6) / 2);
    p.rect(sx, aw + 1, tw + 6, 9, '#fff3d6');
    p.hline(sx, aw + 1, tw + 6, '#e8cf9a').hline(sx, aw + 9, tw + 6, '#e8cf9a');
    p.vline(sx, aw + 2, 7, '#e8cf9a').vline(sx + tw + 5, aw + 2, 7, '#e8cf9a');
    drawText(p, sx + 3, aw + 3, o.sign, o.signColor ?? '#b3203a');
  }
  // goods
  const gy = counterY - 3;
  if (o.goods === 'fuchka') {
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 7;
      p.rect(x, gy, 5, 3, '#d99a4e');
      p.hline(x + 1, gy - 1, 3, '#f0b76a');
      p.px(x + 2, gy, '#7ab85a');
      p.px(x + 2, gy - 1, '#fff3c9');
    }
  } else if (o.goods === 'cha') {
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 8;
      p.rect(x, gy - 1, 4, 4, '#fff8ee');
      p.hline(x, gy - 1, 4, '#c98a4a');
      const sx = (o.frame + i) % 3;
      p.px(x + 1 + (sx === 0 ? 0 : sx === 1 ? 1 : 1), gy - 3, 'rgba(255,255,255,0.7)');
      p.px(x + 1 + (sx === 0 ? 1 : sx === 1 ? 0 : 0), gy - 4, 'rgba(255,255,255,0.5)');
    }
  } else if (o.goods === 'toys') {
    const cs = ['#ff8fa3', '#8fe3ff', '#ffd86b', '#b9f27c'];
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 7;
      p.rect(x, gy - 2, 4, 5, cs[i]);
      p.px(x + 1, gy - 1, '#ffffff');
    }
  } else if (o.goods === 'sweets') {
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 7;
      p.rect(x, gy - 1, 5, 4, '#f6e7c8');
      p.px(x + 1, gy, '#f25f7a').px(x + 3, gy + 1, PAL.marigold).px(x + 2, gy - 2, '#fff8ee');
    }
  }
}

/** Round leafy canopy with highlight/shadow speckles. */
export function canopy(
  p: Pix,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  cols: readonly [string, string, string],
  seed: number,
): void {
  const r = rng(seed);
  const blobs = 9;
  for (let i = 0; i < blobs; i++) {
    const a = (i / blobs) * Math.PI * 2;
    const d = i === 0 ? 0 : 0.55;
    p.disc(Math.round(cx + Math.cos(a) * rx * d), Math.round(cy + Math.sin(a) * ry * d), Math.max(2, rx * 0.55), Math.max(2, ry * 0.55), cols[1]);
  }
  p.disc(cx, cy, rx * 0.9, ry * 0.9, cols[1]);
  // shadow underside
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
    for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
      const nx = x / (rx * 0.9);
      const ny = y / (ry * 0.9);
      if (nx * nx + ny * ny > 1) continue;
      if (ny > 0.35 + (r() - 0.5) * 0.25) p.px(cx + x, cy + y, cols[2]);
    }
  }
  // highlights
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 0.8;
    const x = Math.round(cx + Math.cos(a) * rx * d);
    const y = Math.round(cy + Math.sin(a) * ry * d - ry * 0.15);
    if (y < cy + ry * 0.1) p.px(x, y, cols[0]);
  }
}

export function trunk(p: Pix, x: number, y: number, w: number, h: number): void {
  p.rect(x, y, w, h, PAL.wood);
  p.vline(x, y, h, '#a06c46').vline(x + w - 1, y, h, PAL.woodDark);
  p.rect(x - 1, y + h - 1, w + 2, 1, PAL.woodDark);
  if (w >= 4) p.px(x + 2, y + 3, PAL.woodDark).px(x + 1, y + h - 4, PAL.woodDark);
}

/** A warm paper lantern. */
export function lantern(p: Pix, x: number, y: number, color: string, lit = true): void {
  p.hline(x, y, 1, '#3a2f3f');
  p.rect(x - 1, y + 1, 3, 4, color);
  p.px(x, y + 2, lit ? '#fffbe0' : color).px(x, y + 3, lit ? '#fffbe0' : color);
  p.hline(x - 1, y + 5, 3, '#8a5a3a');
}

/** Soft radial glow sprite (used for light blooms). */
export function glowSprite(radius: number, color: string, alpha = 0.5): HTMLCanvasElement {
  const size = radius * 2;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}
