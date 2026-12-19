/**
 * Hand-drawn pixel-art stand-ins shown inside a Polaroid when the real photo
 * file is missing (see PhotoDef.fallback). 96x72 each.
 */
import { Pix, rng } from './core/pix';
import { PAL } from './core/palette';
import { drawText } from './core/font';
import type { FallbackArt } from '../config';

export const FB_W = 96;
export const FB_H = 72;

const BULB = ['#ffd86b', '#ff8fa3', '#8fe3ff', '#b9f27c', '#ffb62e'];

function bands(p: Pix, cols: readonly string[], y1 = FB_H): void {
  const n = cols.length;
  for (let y = 0; y < y1; y++) {
    const t = (y / y1) * (n - 1);
    const i = Math.min(n - 2, Math.floor(t));
    const f = t - i;
    for (let x = 0; x < FB_W; x++) {
      const d = ((x * 5 + y * 3) % 6) / 6;
      p.px(x, y, f > d ? cols[i + 1] : cols[i]);
    }
  }
}

function stars(p: Pix, n: number, yMax: number, seed: number): void {
  const r = rng(seed);
  for (let i = 0; i < n; i++) p.px((r() * FB_W) | 0, (r() * yMax) | 0, i % 4 === 0 ? '#ffd0e0' : '#fff8ee');
}

/** Two tiny standing figures (Mithi in a saree-ish drape, Dip in a shirt). */
function couple(p: Pix, x: number, y: number, mithi: string, dip: string): void {
  // Mithi
  p.rect(x - 3, y - 9, 6, 9, mithi);
  p.rect(x - 4, y - 4, 8, 4, mithi);
  p.rect(x - 2, y - 14, 4, 4, PAL.skin);
  p.rect(x - 3, y - 15, 6, 3, PAL.hair);
  p.vline(x - 3, y - 13, 6, PAL.hair).vline(x + 2, y - 13, 6, PAL.hair);
  p.px(x + 3, y - 6, '#ffcf4a');
  // Dip
  p.rect(x + 5, y - 10, 6, 6, dip);
  p.rect(x + 5, y - 4, 2, 4, '#2c3560').rect(x + 9, y - 4, 2, 4, '#2c3560');
  p.rect(x + 6, y - 15, 4, 4, PAL.skin);
  p.rect(x + 5, y - 17, 6, 3, PAL.hair);
  p.rect(x + 6, y - 12, 4, 2, PAL.hair);
}

const PAINT: Record<FallbackArt, (p: Pix) => void> = {
  messenger(p) {
    p.rect(0, 0, FB_W, FB_H, '#14162b');
    p.rect(4, 4, FB_W - 8, FB_H - 8, '#1d2140');
    // header
    p.rect(4, 4, FB_W - 8, 10, '#262b52');
    p.disc(11, 9, 3, 3, PAL.skin).rect(8, 6, 7, 2, PAL.hair);
    drawText(p, 17, 7, 'MITHI', '#fff8ee');
    p.px(50, 8, PAL.heart).px(51, 8, PAL.heart).px(50, 9, PAL.heart).px(51, 9, PAL.heart);
    // missed call pill
    p.rect(14, 18, FB_W - 28, 11, '#2f3566');
    drawText(p, 19, 21, 'MISSED VIDEO CHAT', '#ffd86b');
    // bubbles
    p.rect(40, 33, 46, 10, '#3b6cf0');
    p.rect(38, 35, 2, 6, '#3b6cf0');
    drawText(p, 46, 36, 'FROG ???', '#fff8ee');
    p.rect(10, 47, 52, 9, '#343a6e');
    p.rect(62, 49, 2, 5, '#343a6e');
    drawText(p, 14, 49, 'CALL GECHE NAA', '#ffe9a8');
    p.rect(10, 59, 26, 8, '#343a6e');
    drawText(p, 13, 61, 'SORRY...', '#ffe9a8');
    // little frog face
    p.rect(80, 35, 6, 5, '#6dba58').px(80, 34, '#6dba58').px(85, 34, '#6dba58');
    p.px(81, 35, '#ffffff').px(84, 35, '#ffffff').px(81, 36, PAL.ink).px(84, 36, PAL.ink);
  },
  arch(p) {
    bands(p, ['#2c2760', '#553a78', '#8c5074', '#d0786c', '#f0a86a'], 50);
    stars(p, 16, 26, 3);
    p.rect(0, 50, FB_W, 22, '#1f4a35');
    p.rect(0, 50, FB_W, 2, '#2f6b46');
    // arch
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = Math.round(28 + t * 40);
      const y = Math.round(46 - Math.sin(t * Math.PI) * 26);
      p.disc(x, y, 3, 3, '#3f8a45');
      if (i % 4 === 0) p.px(x, y, '#ffd86b');
      if (i % 6 === 0) p.px(x + 1, y - 1, '#f7a8c0');
    }
    p.rect(26, 44, 4, 12, '#b98352').rect(66, 44, 4, 12, '#b98352');
    couple(p, 44, 60, '#f7b9cf', '#f6ecd4');
    p.px(47, 42, PAL.heart).px(48, 42, PAL.heart).px(47, 43, PAL.heart).px(48, 43, PAL.heart);
  },
  // Kuakata sunset as a postcard: stamp, postmark and caption
  kuakata(p) {
    p.rect(0, 0, FB_W, FB_H, '#fff6e0');
    const x0 = 5;
    const y0 = 5;
    const pw = 86;
    const ph = 52;
    p.rect(x0 - 1, y0 - 1, pw + 2, ph + 2, '#3b2a5c');
    const sky = ['#2c2760', '#553a78', '#8c5074', '#d0786c', '#f0a86a', '#ffd86b'];
    for (let y = 0; y < 30; y++) {
      const t = (y / 29) * (sky.length - 1);
      const i = Math.min(sky.length - 2, Math.floor(t));
      const f = t - i;
      for (let x = 0; x < pw; x++) {
        const d = ((x * 5 + y * 3) % 6) / 6;
        p.px(x0 + x, y0 + y, f > d ? sky[i + 1] : sky[i]);
      }
    }
    // sun sinking into the bay
    p.disc(x0 + 43, y0 + 30, 8, 8, '#fff3c9');
    for (let y = 30; y < 40; y++) {
      const c = y < 32 ? '#f0a86a' : y < 36 ? '#3a8fc9' : '#1f5c96';
      p.hline(x0, y0 + y, pw, c);
      for (let x = 0; x < pw; x++) {
        if ((x + y) % 4 < 2 && Math.abs(x - 43) < 18 - (y - 30) * 1.2) p.px(x0 + x, y0 + y, '#ffd86b');
      }
    }
    // foam line, then warm sand
    p.hline(x0, y0 + 40, pw, '#d6f3f5');
    for (let x = 0; x < pw; x++) if ((x * 3) % 5 < 2) p.px(x0 + x, y0 + 41, '#ffffff');
    p.rect(x0, y0 + 42, pw, 10, '#f2cf8e');
    for (let i = 0; i < 30; i++) p.px(x0 + ((i * 37) % pw), y0 + 43 + ((i * 13) % 8), i % 2 ? '#e2b873' : '#fbe6b8');
    // swaying palms framing the view
    for (const [bx, dir] of [[11, 1], [74, -1]] as const) {
      for (let i = 0; i < 28; i++) {
        p.rect(x0 + bx - 1 + Math.round(Math.sin(i * 0.1) * 1.5), y0 + 41 - i, 3, 1, i % 4 === 0 ? '#8a5a3a' : '#5c3824');
      }
      const cx = x0 + bx;
      const cy = y0 + 12;
      for (let i = 0; i < 5; i++) {
        p.rect(cx + dir * (2 + i * 3), cy - (i < 2 ? i * 2 : 2 - i) + 1, 3, 2, '#1f4a35');
        p.rect(cx - dir * (2 + i * 3), cy - (i < 2 ? i * 2 : 2 - i) + 2, 3, 2, '#2f6b46');
      }
      p.rect(cx - 2, cy - 1, 5, 2, '#2f6b46');
    }
    // the two of them, hand in hand
    p.rect(x0 + 39, y0 + 44, 5, 8, '#a9c98f');
    p.rect(x0 + 39, y0 + 50, 5, 2, '#86a872');
    p.rect(x0 + 40, y0 + 40, 3, 4, PAL.skin);
    p.rect(x0 + 39, y0 + 38, 5, 3, PAL.hair);
    p.vline(x0 + 39, y0 + 41, 5, PAL.hair).vline(x0 + 43, y0 + 41, 5, PAL.hair);
    p.rect(x0 + 46, y0 + 43, 5, 6, '#c98a3a');
    p.rect(x0 + 46, y0 + 49, 2, 3, '#3a4f86').rect(x0 + 49, y0 + 49, 2, 3, '#3a4f86');
    p.rect(x0 + 47, y0 + 39, 3, 4, PAL.skin);
    p.rect(x0 + 46, y0 + 37, 5, 3, PAL.hair);
    p.rect(x0 + 44, y0 + 47, 2, 1, PAL.skin);
    const heart = ['.rr.rr.', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
    p.art(x0 + 41, y0 + 30, heart, { r: PAL.heart });
    // stamp + postmark
    p.rect(x0 + 72, y0 + 5, 11, 13, '#fff8ee');
    for (let i = 0; i < 11; i += 2) {
      p.px(x0 + 72 + i, y0 + 5, '#e8d9b8');
      p.px(x0 + 72 + i, y0 + 17, '#e8d9b8');
    }
    for (let i = 5; i < 13; i += 2) {
      p.px(x0 + 72, y0 + i, '#e8d9b8');
      p.px(x0 + 82, y0 + i, '#e8d9b8');
    }
    p.rect(x0 + 75, y0 + 8, 5, 5, '#ff9d3c');
    p.hline(x0 + 74, y0 + 14, 7, '#3a8fc9');
    for (let k = 0; k < 3; k++) {
      for (let x = 0; x < 14; x++) p.px(x0 + 54 + x, y0 + 8 + k * 3 + Math.round(Math.sin(x * 0.9)), '#3b2a5c');
    }
    drawText(p, 6, 62, 'GREETINGS FROM KUAKATA', '#b3203a');
  },
  campus(p) {
    bands(p, ['#1b2148', '#2f4fb3', '#6e7fd0', '#f0a8b8'], 40);
    p.rect(0, 40, FB_W, 32, '#3b7a40');
    // glass building
    p.rect(8, 14, 54, 30, '#dfe9f5');
    for (let y = 17; y < 42; y += 6) for (let x = 11; x < 60; x += 8) p.rect(x, y, 6, 4, y % 12 === 5 ? '#ffd86b' : '#6fa8dc');
    p.rect(30, 34, 10, 10, '#7a4c2e');
    p.rect(8, 10, 54, 4, '#b3203a');
    drawText(p, 12, 11, 'UAP CSE', '#fff8ee');
    // cafe table + cups
    p.rect(70, 48, 16, 2, '#c98a4a').rect(77, 50, 2, 10, '#8a5a3a');
    p.rect(72, 45, 3, 3, '#fff8ee').rect(80, 45, 3, 3, '#fff8ee');
    p.px(73, 43, '#ffffff').px(81, 43, '#ffffff');
    couple(p, 60, 62, '#f7b9cf', '#6c7688');
  },
  brickwall(p) {
    bands(p, ['#c9d6e2', '#dfe6ea', '#eef2f2'], 46);
    for (let i = 0; i < 7; i++) p.disc(8 + i * 14, 34 - (i % 2) * 4, 10, 9, i % 2 ? '#6d8f7a' : '#5a7d6a');
    p.rect(0, 44, FB_W, 28, '#5a8a5c');
    // low red brick wall
    p.rect(0, 46, FB_W, 12, PAL.brick);
    for (let y = 46; y < 58; y += 4) for (let x = (y / 4) % 2 === 0 ? 0 : -4; x < FB_W; x += 8) p.rect(x, y, 7, 3, (x + y) % 3 === 0 ? PAL.brickLight : PAL.brickDark);
    p.rect(0, 44, FB_W, 2, '#e8dcc6');
    couple(p, 40, 44, '#f5e6c8', '#6c7688');
  },
  cha(p) {
    bands(p, ['#12132e', '#1b2148', '#2c2760'], 40);
    stars(p, 14, 26, 9);
    p.rect(0, 40, FB_W, 32, '#2a2f3f');
    // stall
    p.rect(18, 18, 60, 6, '#ff8a2a');
    for (let x = 18; x < 78; x += 6) p.rect(x, 18, 3, 6, '#fff8ee');
    p.rect(20, 24, 3, 30, '#8a5a3a').rect(73, 24, 3, 30, '#8a5a3a');
    p.rect(20, 40, 56, 14, '#c98a4a');
    p.hline(20, 40, 56, '#e0b07a');
    drawText(p, 34, 44, 'CHA', '#fff3d6');
    p.disc(30, 36, 4, 3, '#ffcf6b');
    for (let i = 0; i < 3; i++) p.px(28 + i * 2, 31 - i, '#ffffff');
    p.rect(40, 36, 4, 4, '#fff8ee').rect(48, 36, 4, 4, '#fff8ee');
    p.px(41, 34, '#ffffff').px(49, 34, '#ffffff');
    couple(p, 52, 64, '#f5e6c8', '#6c7688');
  },
  bridge(p) {
    bands(p, ['#0a0b1c', '#12132e', '#1b2148'], 40);
    stars(p, 18, 28, 5);
    p.rect(0, 40, FB_W, 32, '#1d2452');
    // arched bridge with lights
    for (let x = 6; x < 90; x++) {
      const t = (x - 6) / 84;
      const y = Math.round(44 - Math.sin(t * Math.PI) * 12);
      p.vline(x, y, 3, '#2f3566');
      if (x % 5 === 0) {
        p.px(x, y - 1, BULB[(x / 5) % 5]);
        for (let k = 1; k < 9; k++) if ((x + k) % 3 === 0) p.px(x, y + 3 + k, '#ffcf6b');
      }
    }
    for (let i = 0; i < 26; i++) p.px((i * 37) % FB_W, 52 + ((i * 13) % 18), i % 2 ? '#ffcf6b' : '#ff9fc0');
    couple(p, 44, 46, '#f5e6c8', '#6c7688');
  },
  temple(p) {
    bands(p, ['#12132e', '#1b2148', '#3b2a5c'], 44);
    stars(p, 14, 22, 11);
    p.rect(0, 44, FB_W, 28, '#3a2a44');
    // shikhara
    for (let y = 10; y < 40; y++) {
      const half = Math.round(4 + (y - 10) * 0.5);
      p.hline(48 - half, y, half * 2, y % 4 === 0 ? '#f6e7c8' : '#e8d5ac');
    }
    p.rect(46, 6, 4, 4, '#ffcf4a').px(47, 4, '#fff8ee').px(48, 4, '#fff8ee');
    p.rect(38, 34, 20, 10, '#7a1830');
    p.rect(44, 36, 8, 8, '#ffd86b');
    // pillars
    for (const x of [22, 30, 64, 72]) {
      p.rect(x, 28, 4, 16, '#f6e7c8');
      p.rect(x, 26, 4, 2, '#b3203a');
      p.rect(x, 44, 4, 2, '#b3203a');
    }
    // garland + diyas
    for (let x = 20; x < 76; x++) p.px(x, Math.round(26 + Math.sin(((x - 20) / 56) * Math.PI) * 4), x % 2 ? PAL.marigold : '#ffd86b');
    for (let x = 8; x < 90; x += 8) {
      p.rect(x, 62, 3, 2, '#b5651d').px(x + 1, 61, '#ffd86b').px(x + 1, 60, '#ff8a2a');
    }
    couple(p, 42, 58, '#8a1c38', '#f6ecd4');
  },
  wedding(p) {
    bands(p, ['#1a1030', '#3b2a5c', '#6e4478'], 44);
    stars(p, 12, 20, 13);
    p.rect(0, 44, FB_W, 28, '#4a2038');
    // mandap
    p.rect(22, 12, 52, 4, '#b3203a');
    for (let x = 22; x < 74; x += 4) p.px(x, 16, x % 8 === 0 ? PAL.marigold : '#ffd86b');
    for (const x of [24, 68]) {
      p.rect(x, 16, 4, 30, '#f6e7c8');
      p.rect(x, 16, 4, 2, '#b3203a').rect(x, 44, 4, 2, '#b3203a');
    }
    for (let x = 28; x < 68; x++) p.px(x, Math.round(18 + Math.sin(((x - 28) / 40) * Math.PI) * 5), x % 2 ? PAL.marigold : '#ff8a5c');
    // couple: bride with mukut, groom with topor
    p.rect(42, 34, 6, 12, '#8a1c38').rect(40, 40, 10, 6, '#8a1c38').rect(43, 30, 4, 4, PAL.skin);
    p.rect(42, 28, 6, 3, PAL.hair).rect(41, 26, 8, 2, '#fffaf0').px(43, 25, '#d8363f').px(46, 25, '#d8363f');
    p.rect(52, 33, 6, 13, '#f6ecd4').rect(53, 29, 4, 4, PAL.skin).rect(52, 27, 6, 2, PAL.hair);
    p.rect(53, 22, 4, 5, '#fffaf0').rect(53, 24, 4, 1, '#d8363f');
    // petals
    const r = rng(21);
    for (let i = 0; i < 40; i++) p.px((r() * FB_W) | 0, (r() * 44) | 0, i % 3 === 0 ? '#f7a8c0' : i % 3 === 1 ? PAL.marigold : '#e0354f');
    for (let x = 10; x < 90; x += 9) p.rect(x, 64, 3, 2, '#b5651d').px(x + 1, 63, '#ffd86b');
  },
  home(p) {
    p.rect(0, 0, FB_W, FB_H, '#f9cbd8');
    for (let x = 3; x < FB_W; x += 6) p.vline(x, 0, 46, '#f4bccd');
    p.rect(0, 46, FB_W, 26, '#e9c9a0');
    p.hline(0, 46, FB_W, '#f3d9b4');
    // fairy lights
    for (let x = 4; x < 92; x++) {
      const y = Math.round(6 + Math.sin(((x - 4) / 88) * Math.PI * 3) * 3);
      p.px(x, y, '#3a2f3f');
      if (x % 6 === 0) p.px(x, y + 1, BULB[(x / 6) % 5]);
    }
    // bed with shared blanket
    p.rect(8, 30, 44, 18, '#b98352');
    p.rect(8, 26, 44, 6, '#fff8ee');
    p.rect(10, 30, 40, 14, '#7a9fd6');
    for (let x = 12; x < 48; x += 6) p.px(x, 34 + ((x / 6) % 2) * 3, '#f7a8c0');
    p.rect(12, 24, 10, 4, '#f7a8c0').rect(24, 24, 10, 4, '#cfe0f5');
    // cake on a table
    p.rect(64, 40, 22, 3, '#c98a4a').rect(73, 43, 3, 12, '#8a5a3a');
    p.rect(67, 32, 16, 8, '#fff8ee').rect(67, 35, 16, 1, '#f7a8c0').rect(69, 28, 12, 4, '#fbd3de');
    for (const x of [70, 75, 80]) p.vline(x, 25, 3, '#ffd86b').px(x, 24, '#ff8a2a');
  },
  hearts(p) {
    bands(p, ['#3b2a5c', '#8c5074', '#f25f7a'], FB_H);
    for (const [x, y, s] of [[20, 20, 3], [48, 34, 4], [72, 18, 3], [30, 50, 2], [64, 54, 3]] as const) {
      const rows = ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== '.') p.rect(x + i * s, y + j * s, s, s, row[i] === 'R' ? '#ffb3c4' : PAL.heart);
      });
    }
  },
};

const cache = new Map<FallbackArt, HTMLCanvasElement>();

export function fallbackArt(kind: FallbackArt): HTMLCanvasElement {
  let c = cache.get(kind);
  if (!c) {
    const p = new Pix(FB_W, FB_H);
    PAINT[kind](p);
    c = p.canvas;
    cache.set(kind, c);
  }
  return c;
}
