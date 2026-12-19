/**
 * 32x32 RPG dialogue portraits, drawn from the same Look as the overworld
 * sprites so the outfits always match.
 */
import { Pix } from './core/pix';
import { PAL } from './core/palette';
import type { CharId, PortraitExpr } from './core/types';
import { lookFor } from './sprites';

const cache = new Map<string, HTMLCanvasElement>();

const BG: Record<string, [string, string]> = {
  mithi: ['#ffe3ec', '#f9bdd0'],
  dip: ['#dcecff', '#a9cdf5'],
  vendor: ['#ffedc2', '#f7cf7a'],
  guestA: ['#e8f6d8', '#b9dc9a'],
  guestB: ['#e8ecff', '#b9c3ee'],
  guestC: ['#dff6f2', '#a5ddd3'],
  father: ['#f3ead7', '#d9c9a0'],
  mother: ['#fff0c2', '#f2c14e'],
  fatherB: ['#e3ecfb', '#a9c3ea'],
  motherB: ['#dff2e4', '#8fc7a4'],
  chaWala: ['#e3ecfb', '#a9c3ea'],
};

function drawPortrait(id: CharId, outfit: string, expr: PortraitExpr): Pix {
  const look = lookFor(id, outfit);
  const o = look.outfit;
  const p = new Pix(32, 32);
  const [bg1, bg2] = BG[id] ?? BG.vendor;
  const wavy = look.hairStyle === 'wavy';

  // ---- frame
  p.rect(2, 0, 28, 32, bg1).rect(0, 2, 32, 28, bg1);
  p.rect(2, 20, 28, 12, bg2).rect(0, 22, 32, 10, bg2);
  p.rect(1, 1, 30, 30, bg1).rect(0, 2, 32, 28, bg1);
  p.rect(1, 21, 30, 10, bg2).rect(0, 23, 32, 8, bg2);

  // ---- back layer
  if (look.veil) {
    p.rect(5, 3, 22, 24, look.veil);
    p.rect(4, 6, 24, 19, look.veil);
    if (look.veilTrim) p.rect(4, 25, 24, 2, look.veilTrim).rect(4, 6, 1, 19, look.veilTrim).rect(27, 6, 1, 19, look.veilTrim);
  }
  if (wavy) {
    p.rect(6, 6, 20, 17, look.hair);
    p.rect(5, 9, 22, 12, look.hair);
    p.rect(5, 20, 4, 4, look.hair).rect(23, 20, 4, 4, look.hair);
    p.rect(6, 23, 3, 3, look.hair).rect(23, 23, 3, 3, look.hair);
    p.px(7, 12, look.hairHi).px(7, 16, look.hairHi).px(24, 13, look.hairHi).px(24, 17, look.hairHi);
  } else if (look.hairStyle === 'bun') {
    p.rect(11, 0, 10, 5, look.hair).rect(10, 1, 12, 3, look.hair);
    p.rect(6, 6, 20, 12, look.hair);
  }

  // ---- shoulders
  p.rect(5, 25, 22, 7, o.top);
  p.rect(7, 24, 18, 1, o.top);
  p.rect(5, 25, 2, 7, o.topShade).rect(25, 25, 2, 7, o.topShade);
  p.rect(5, 31, 22, 1, o.topShade);
  if (o.jacket) {
    p.rect(5, 25, 6, 7, o.jacket).rect(21, 25, 6, 7, o.jacket);
    p.rect(7, 24, 4, 1, o.jacket).rect(21, 24, 4, 1, o.jacket);
    if (o.accent) p.vline(10, 26, 6, o.accent).vline(21, 26, 6, o.accent);
  }
  if (o.collar) {
    p.rect(12, 24, 8, 1, o.collar);
    p.px(12, 25, o.collar).px(19, 25, o.collar).px(13, 25, o.collar).px(18, 25, o.collar);
    if (o.kind === 'pants' && !o.jacket) p.px(15, 25, o.collar).px(16, 25, o.collar);
  }
  if (o.accent && !o.jacket && o.kind !== 'pants') p.rect(5, 30, 22, 1, o.accent);
  if (o.dots) {
    p.px(7, 27, o.dots).px(24, 28, o.dots).px(14, 28, o.dots).px(18, 29, o.dots).px(9, 30, o.dots);
  }
  if (o.drape) {
    for (let i = 0; i < 8; i++) p.rect(21 - Math.floor(i * 1.5), 24 + i, 5, 1, o.drape);
    if (o.drapeTrim) p.rect(10, 31, 5, 1, o.drapeTrim);
  }
  // neck
  p.rect(13, 21, 6, 4, look.skinShade);
  p.rect(13, 21, 6, 1, look.skinShade);

  // ---- head
  p.rect(8, 7, 16, 14, look.skin);
  p.rect(9, 6, 14, 1, look.skin);
  p.rect(9, 21, 14, 1, look.skin);
  p.rect(7, 9, 1, 10, look.skin).rect(24, 9, 1, 10, look.skin);
  p.rect(9, 20, 14, 1, look.skinShade);
  p.vline(23, 9, 11, look.skinShade);

  // hair top
  p.rect(7, 3, 18, 5, look.hair);
  p.rect(8, 2, 16, 1, look.hair);
  p.rect(6, 5, 2, 6, look.hair).rect(24, 5, 2, 6, look.hair);
  if (look.hairStyle === 'fluffy') {
    p.px(7, 2, look.hair).px(11, 1, look.hair).px(16, 1, look.hair).px(21, 2, look.hair);
    p.px(5, 6, look.hair).px(26, 6, look.hair).px(6, 9, look.hair).px(25, 9, look.hair);
    p.px(5, 11, look.hair).px(26, 11, look.hair);
  }
  p.rect(9, 4, 3, 1, look.hairHi).px(19, 4, look.hairHi).px(20, 4, look.hairHi);
  if (wavy) {
    // centre part + soft fringe
    p.rect(14, 5, 4, 2, look.hair);
    p.px(13, 7, look.hair).px(18, 7, look.hair);
    p.rect(8, 7, 3, 2, look.hair).rect(21, 7, 3, 2, look.hair);
    p.px(11, 8, look.hair).px(20, 8, look.hair);
  } else {
    p.rect(8, 7, 16, 1, look.hair);
    p.px(9, 8, look.hair).px(22, 8, look.hair);
  }

  // ---- beard / stubble
  if (look.beard) {
    p.rect(8, 16, 16, 5, look.hair);
    p.rect(9, 21, 14, 3, look.hair);
    p.rect(11, 24, 10, 1, look.hair);
    p.rect(7, 14, 1, 5, look.hair).rect(24, 14, 1, 5, look.hair);
    p.rect(11, 14, 10, 2, look.hair); // moustache
    p.px(10, 16, look.hair).px(21, 16, look.hair);
    p.px(9, 19, look.hairHi).px(14, 22, look.hairHi).px(20, 20, look.hairHi);
    // mouth
    p.rect(14, 17, 4, 1, '#c96a6a');
    if (expr === 'happy' || expr === 'love') p.rect(14, 17, 4, 2, '#8c3a3a').rect(15, 18, 2, 1, '#e88a8a');
    if (expr === 'panic') p.rect(13, 17, 6, 2, '#8c3a3a').rect(14, 17, 4, 1, '#fff8ee');
  } else if (look.stubble) {
    p.rect(9, 19, 14, 2, look.skinShade);
    p.rect(11, 21, 10, 1, look.skinShade);
  }

  // ---- eyes
  const ink = PAL.ink;
  const eyeY = 12;
  const eyeXs = [10, 19];
  if (expr === 'happy') {
    for (const x of eyeXs) {
      p.px(x, eyeY + 1, ink).px(x + 1, eyeY, ink).px(x + 2, eyeY + 1, ink);
    }
  } else if (expr === 'love') {
    for (const x of eyeXs) {
      p.art(x - 1, eyeY - 1, ['.r.r.', 'rrrrr', '.rrr.', '..r..'], { r: '#ff3d6e' });
    }
  } else if (expr === 'panic') {
    for (const x of eyeXs) {
      p.rect(x - 1, eyeY - 1, 4, 4, '#ffffff');
      p.rect(x, eyeY, 2, 2, ink);
    }
  } else if (expr === 'shy') {
    for (const x of eyeXs) {
      p.rect(x, eyeY, 3, 3, '#ffffff');
      p.rect(x, eyeY + 1, 2, 2, ink);
    }
  } else {
    for (const x of eyeXs) {
      p.rect(x, eyeY, 3, 3, ink);
      p.px(x, eyeY, '#ffffff');
      p.rect(x + 1, eyeY + 2, 2, 1, '#4a3a55');
    }
  }
  // brows
  const browY = expr === 'panic' ? eyeY - 3 : eyeY - 2;
  for (const x of eyeXs) {
    if (expr === 'panic') p.hline(x - 1, browY, 4, look.hair);
    else if (expr === 'shy') p.hline(x, browY + 1, 3, look.hair);
    else p.hline(x, browY, 3, look.hair);
  }

  // ---- nose, blush, mouth
  p.px(15, 15, look.skinShade).px(16, 15, look.skinShade);
  const blushSize = expr === 'shy' || expr === 'love' ? 3 : 2;
  const blushCol = expr === 'shy' || expr === 'love' ? '#ee8f86' : look.blush;
  p.rect(8, 16, blushSize, expr === 'shy' ? 2 : 1, blushCol);
  p.rect(24 - blushSize, 16, blushSize, expr === 'shy' ? 2 : 1, blushCol);
  if (!look.beard) {
    if (expr === 'happy' || expr === 'love') {
      p.rect(14, 17, 4, 2, '#8c3a3a');
      p.rect(15, 18, 2, 1, '#e88a8a');
    } else if (expr === 'panic') {
      p.rect(13, 17, 6, 2, '#8c3a3a');
      p.rect(14, 17, 4, 1, '#fff8ee');
    } else if (expr === 'shy') {
      p.rect(15, 17, 2, 1, '#8c3a3a');
    } else if (expr === 'neutral') {
      p.rect(14, 17, 4, 1, '#8c3a3a');
    } else {
      p.px(14, 17, '#8c3a3a').px(15, 18, '#8c3a3a').px(16, 18, '#8c3a3a').px(17, 17, '#8c3a3a');
    }
  }
  if (expr === 'panic') {
    // sweat drop
    p.art(26, 5, ['.b.', 'bbb', 'bwb', '.b.'], { b: '#8fd0f5', w: '#ffffff' });
  }

  // ---- face details
  if (look.bindi) p.rect(15, 9, 2, 2, look.bindi);
  if (look.tilak) p.rect(15, 8, 2, 5, look.tilak);
  if (look.glasses) {
    const g = '#eef3fa';
    p.rect(8, eyeY - 2, 6, 6, 'rgba(255,255,255,0.25)');
    p.rect(18, eyeY - 2, 6, 6, 'rgba(255,255,255,0.25)');
    for (const x of [8, 18]) {
      p.hline(x, eyeY - 2, 6, g).hline(x, eyeY + 3, 6, g).vline(x, eyeY - 1, 4, g).vline(x + 5, eyeY - 1, 4, g);
    }
    p.hline(14, eyeY - 1, 4, g);
    p.hline(6, eyeY - 1, 2, g).hline(24, eyeY - 1, 2, g);
  }
  if (look.gajra) {
    for (const [x, y] of [[6, 6], [7, 5], [25, 6], [24, 5], [6, 10], [25, 10], [7, 14], [24, 14]] as const) {
      p.px(x, y, look.gajra);
    }
  }

  // ---- headgear
  if (look.headgear === 'topor') {
    p.art(10, 0, [
      '.....ww.....',
      '....wrrw....',
      '....wwww....',
      '...wwrrww...',
      '...wwwwww...',
      '..wwrrrrww..',
      '.wwwwwwwwww.',
    ], { w: '#fffaf0', r: '#d8363f' });
    p.px(6, 7, '#d8363f').px(25, 7, '#d8363f');
  }
  if (look.headgear === 'mukut') {
    p.art(6, 1, [
      '...w..rr..w...',
      '..ww.rrrr.ww..',
      '.wwwwrrrrwwww.',
      'wwrwwwwwwwwrww',
      'wrwrwrwrwrwrwr',
      '.wwwwwwwwwwww.',
    ], { w: '#fffaf0', r: '#d8363f' });
    p.vline(6, 7, 14, '#fffaf0').vline(25, 7, 14, '#fffaf0');
    p.px(7, 9, '#d8363f').px(24, 9, '#d8363f').px(7, 14, '#d8363f').px(24, 14, '#d8363f');
    p.rect(15, 6, 2, 2, '#e02b4f');
  }

  // ---- border
  p.rect(2, 0, 28, 1, PAL.ink).rect(2, 31, 28, 1, PAL.ink).rect(0, 2, 1, 28, PAL.ink).rect(31, 2, 1, 28, PAL.ink);
  p.px(1, 1, PAL.ink).px(30, 1, PAL.ink).px(1, 30, PAL.ink).px(30, 30, PAL.ink);
  return p;
}

export function getPortrait(id: CharId, outfit: string, expr: PortraitExpr = 'smile'): HTMLCanvasElement {
  const key = `${id}:${outfit}:${expr}`;
  let c = cache.get(key);
  if (!c) {
    c = drawPortrait(id, outfit, expr).canvas;
    cache.set(key, c);
  }
  return c;
}
