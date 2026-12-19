/**
 * Procedural pixel-art characters.
 *
 * Every character is drawn into a 24x36 offscreen canvas (feet at 12,33) from
 * a small "Look" description: skin, hair, face details and an outfit. The same
 * description produces the 4-direction walk frames and the matching 32x32
 * dialogue portrait (see portraits.ts).
 */
import { Pix } from './core/pix';
import { PAL, DIRS, type Dir } from './core/palette';
import type { CharId, DipOutfit, MithiOutfit, NpcOutfit, SpriteSet } from './core/types';

export const SPR_W = 24;
export const SPR_H = 36;
const HEAD_X = 6;
const HEAD_Y = 6;
const FEET_Y = 33;

type HairStyle = 'wavy' | 'fluffy' | 'bun' | 'short';

interface Outfit {
  kind: 'dress' | 'pants' | 'saree';
  top: string;
  topShade: string;
  collar?: string;
  /** trims, borders, zips */
  accent?: string;
  bottom: string;
  bottomShade: string;
  /** border along the hem (dress / saree) */
  hem?: string;
  shoe: string;
  /** bare legs (salwar / shorts) instead of trousers */
  bareLegs?: boolean;
  /** small floral dots printed on the top / bottom */
  dots?: string;
  dotsBottom?: string;
  sleeve?: 'short' | 'long';
  bangles?: string;
  /** open jacket colour drawn over the shirt */
  jacket?: string;
  /** scarf / pallu draped diagonally across the torso */
  drape?: string;
  drapeTrim?: string;
}

interface Look {
  skin: string;
  skinShade: string;
  blush: string;
  hair: string;
  hairHi: string;
  hairStyle: HairStyle;
  beard?: boolean;
  stubble?: boolean;
  glasses?: boolean;
  bindi?: string;
  tilak?: string;
  headgear?: 'topor' | 'mukut';
  veil?: string;
  veilTrim?: string;
  gajra?: string;
  outfit: Outfit;
}

// ---------------------------------------------------------------- head art

const FRONT_BASE = [
  '..hhhhhhhh..',
  '.hhhhhhhhhh.',
  'hhhhhhhhhhhh',
  'hhhHhhhhHhhh',
  'hhhsshhsshhh',
  'hsswesswessh',
  'hsseessseesh',
  'hsseessseesh',
  'hbbssssssbbh',
  '..sssmmsss..',
  '...ssssss...',
  '....ssss....',
];

/** Wavy shoulder-length hair framing the face. */
const FRONT_WAVY = [
  '..hhhhhhhh..',
  '.hhhhhhhhhh.',
  'hhhhhhhhhhhh',
  'hhhHhhhhHhhh',
  'hhhsshhsshhh',
  'hsswesswessh',
  'hsseessseesh',
  'hsseessseesh',
  'hbbssssssbbh',
  'hhssssmmsshh',
  'hh.ssssss.hh',
  'hhh.ssss.hhh',
];

const FRONT_BEARD = [
  '..hhhhhhhh..',
  '.hhhhhhhhhh.',
  'hhhhhhhhhhhh',
  'hhhHhhhhHhhh',
  'hhhsshhsshhh',
  'hsswesswessh',
  'hsseessseesh',
  'hsseessseesh',
  'hBBsMMMMsBBh',
  '.BBBBmmBBBB.',
  '..BBBBBBBB..',
  '...BBBBBB...',
];

const FRONT_STUBBLE = [
  '..hhhhhhhh..',
  '.hhhhhhhhhh.',
  'hhhhhhhhhhhh',
  'hhhHhhhhHhhh',
  'hhhsshhsshhh',
  'hsswesswessh',
  'hsseessseesh',
  'hsseessseesh',
  'hbbssssssbbh',
  '..sssmmsss..',
  '..ssTTTTss..',
  '...TTTTTT...',
];

const BACK_BASE = [
  '..hhhhhhhh..',
  '.hhhhhhhhhh.',
  'hhhhhhhhhhhh',
  'hhhHhhhhHhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  '..hhhhhhhh..',
  '...hhhhhh...',
];

const BACK_WAVY = [
  '..hhhhhhhh..',
  '.hhhhhhhhhh.',
  'hhhhhhhhhhhh',
  'hhhHhhhhHhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
  'hhhhhhhhhhhh',
];

const SIDE_BASE = [
  '...hhhhhhh..',
  '..hhhhhhhhh.',
  '.hhhhhhhhhhh',
  '.hhhHhhhhhhh',
  '.hhhshhhhhhh',
  '.hsssssshhhh',
  '.hswessshhhh',
  '.hseessshhhh',
  '.hsssssshhhh',
  '..sssssshhhh',
  '..sssssshhh.',
  '...ssssshh..',
];

const SIDE_WAVY = [
  '...hhhhhhh..',
  '..hhhhhhhhh.',
  '.hhhhhhhhhhh',
  '.hhhHhhhhhhh',
  '.hhhshhhhhhh',
  '.hsssssshhhh',
  '.hswessshhhh',
  '.hseessshhhh',
  '.hsssssshhhh',
  '..sssssshhhh',
  '..sssssshhhh',
  '...ssssshhhh',
];

const SIDE_BEARD = [
  '...hhhhhhh..',
  '..hhhhhhhhh.',
  '.hhhhhhhhhhh',
  '.hhhHhhhhhhh',
  '.hhhshhhhhhh',
  '.hsssssshhhh',
  '.hswessshhhh',
  '.hseessshhhh',
  '.hsMMsshhhhh',
  '..sBBBBhhhhh',
  '..BBBBhhhhh.',
  '...BBBhhhh..',
];

const SIDE_STUBBLE = [
  '...hhhhhhh..',
  '..hhhhhhhhh.',
  '.hhhhhhhhhhh',
  '.hhhHhhhhhhh',
  '.hhhshhhhhhh',
  '.hsssssshhhh',
  '.hswessshhhh',
  '.hseessshhhh',
  '.hsssssshhhh',
  '..sssssshhhh',
  '..ssTTThhhh.',
  '...TTTTshh..',
];

/** Closed-eye variants keep the last eye row as a lash line. */
function blinkRows(rows: readonly string[]): string[] {
  const out = rows.slice();
  const clear = (r: number) => {
    out[r] = out[r].replace(/[we]/g, 's');
  };
  clear(5);
  clear(6);
  if (/e/.test(out[7])) out[7] = out[7].replace(/w/g, 'e');
  return out;
}

function headPalette(look: Look): Record<string, string> {
  return {
    h: look.hair,
    H: look.hairHi,
    s: look.skin,
    S: look.skinShade,
    e: PAL.ink,
    w: '#ffffff',
    b: look.blush,
    m: '#8c3a3a',
    B: look.hair,
    M: look.hairHi,
    T: '#c58a63',
  };
}

function headRows(look: Look, dir: Dir, blink: boolean): readonly string[] {
  let rows: readonly string[];
  if (dir === 'up') {
    rows = look.hairStyle === 'wavy' ? BACK_WAVY : BACK_BASE;
  } else if (dir === 'down') {
    if (look.beard) rows = FRONT_BEARD;
    else if (look.stubble) rows = FRONT_STUBBLE;
    else rows = look.hairStyle === 'wavy' ? FRONT_WAVY : FRONT_BASE;
  } else {
    if (look.beard) rows = SIDE_BEARD;
    else if (look.stubble) rows = SIDE_STUBBLE;
    else rows = look.hairStyle === 'wavy' ? SIDE_WAVY : SIDE_BASE;
  }
  return blink && dir !== 'up' ? blinkRows(rows) : rows;
}

// ---------------------------------------------------------------- drawing

function drawChar(look: Look, dir: Dir, frame: number): Pix {
  const p = new Pix(SPR_W, SPR_H);
  const o = look.outfit;
  const side = dir === 'left' || dir === 'right';
  const back = dir === 'up';
  const step = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const bob = frame === 1 || frame === 2 ? 1 : 0;
  const ty = 18 + bob; // torso top
  const hy = HEAD_Y + bob;
  const wavy = look.hairStyle === 'wavy';

  // ---- back layer: veil, long hair, scarf tails
  if (look.veil) {
    p.rect(4, hy - 1, 16, 18, look.veil);
    if (look.veilTrim) p.rect(4, hy + 16, 16, 1, look.veilTrim);
  }
  if (wavy && dir === 'up') {
    p.rect(6, ty, 12, 5, look.hair);
    p.rect(7, ty + 5, 10, 1, look.hair);
    p.px(7, ty + 6, look.hair).px(10, ty + 6, look.hair).px(13, ty + 6, look.hair).px(16, ty + 6, look.hair);
  }
  if (wavy && side) {
    p.rect(13, ty - 1, 5, 5, look.hair);
    p.px(14, ty + 4, look.hair).px(16, ty + 4, look.hair);
  }
  if (o.drape && side) {
    // scarf tail streaming behind
    const sway = step;
    p.rect(14, ty, 4, 6, o.drape);
    p.rect(15 + sway, ty + 6, 3, 3, o.drape);
  }
  if (o.drape && !side) {
    p.rect(back ? 8 : 15, ty + 1, 3, 8, o.drape);
    p.rect(back ? 8 : 16, ty + 9, 2, 2, o.drape);
  }

  // ---- legs & lower body
  const leg = o.bareLegs ? look.skin : o.bottom;
  const legShade = o.bareLegs ? look.skinShade : o.bottomShade;
  if (o.kind === 'pants') {
    if (side) {
      const f = step === -1 ? -2 : 0;
      const b = step === -1 ? 2 : 0;
      p.rect(10 + b, 26, 3, 5, legShade);
      p.rect(9 + b, 31, 4, 2, o.shoe);
      p.rect(10 + f, 26, 3, 5, leg);
      p.rect(9 + f, 31, 4, 2, o.shoe);
    } else {
      const lUp = step === 1 ? 1 : 0;
      const rUp = step === -1 ? 1 : 0;
      p.rect(8, 26, 3, 5 - lUp, leg);
      p.rect(8, 31 - lUp, 3, 2, o.shoe);
      p.rect(13, 26, 3, 5 - rUp, legShade);
      p.rect(13, 31 - rUp, 3, 2, o.shoe);
      p.rect(11, 26, 2, 3, legShade);
    }
  } else if (o.kind === 'dress') {
    const sway = side ? 0 : step;
    const lift = side ? 0 : Math.abs(step);
    // feet
    if (side) {
      p.rect(9, 31, 4, 2, o.shoe);
    } else {
      p.rect(8, 31 - (step === 1 ? 1 : 0), 3, 2, o.shoe);
      p.rect(13, 31 - (step === -1 ? 1 : 0), 3, 2, o.shoe);
      p.rect(11, 30, 2, 2, look.skinShade);
    }
    // skirt
    const wide = side && step === -1 ? 1 : 0;
    p.rect(8, ty + 6, 8, 2, o.bottom);
    p.rect(7 - wide + sway, ty + 8, 10 + wide * 2, 4 - lift, o.bottom);
    p.rect(15 + wide + sway, ty + 8, 1 + wide, 4 - lift, o.bottomShade);
    if (o.hem) p.rect(7 - wide + sway, ty + 11 - lift, 10 + wide * 2, 1, o.hem);
    if (o.dotsBottom) {
      for (let i = 0; i < 4; i++) p.px(9 + i * 2 + sway, ty + 9 + (i % 2), o.dotsBottom);
    }
  } else {
    // saree: draped to the floor, toes peeking out
    if (side) {
      p.rect(9, 32, 4, 1, o.shoe);
      p.rect(8, ty + 6, 8, 8, o.bottom);
      p.rect(14, ty + 6, 2, 8, o.bottomShade);
      if (o.hem) p.rect(8, ty + 13, 8, 1, o.hem);
    } else {
      p.rect(8, 32, 3, 1, o.shoe).rect(13, 32, 3, 1, o.shoe);
      const sway = step;
      p.rect(8, ty + 6, 8, 2, o.bottom);
      p.rect(7 + sway, ty + 8, 10, 6, o.bottom);
      p.rect(15 + sway, ty + 8, 2, 6, o.bottomShade);
      if (o.hem) {
        p.rect(7 + sway, ty + 13, 10, 1, o.hem);
        p.rect(7 + sway, ty + 8, 1, 6, o.hem);
      }
      if (o.dotsBottom) {
        for (let i = 0; i < 5; i++) p.px(8 + i * 2 + sway, ty + 10 + (i % 2), o.dotsBottom);
      }
    }
  }

  // ---- torso
  const sleeve = o.sleeve ?? 'long';
  const armCol = sleeve === 'long' ? (o.jacket ?? o.top) : o.top;
  if (side) {
    const ax = 11 - step;
    p.rect(9, ty, 6, 8, o.top);
    p.rect(14, ty, 1, 8, o.topShade);
    if (o.jacket) {
      p.rect(9, ty, 2, 8, o.jacket);
      p.rect(14, ty, 1, 8, o.jacket);
    }
    if (o.collar) p.rect(9, ty, 2, 1, o.collar);
    if (o.accent) p.rect(9, ty + 7, 6, 1, o.accent);
    if (o.dots) {
      p.px(10, ty + 2, o.dots).px(13, ty + 3, o.dots).px(11, ty + 5, o.dots).px(13, ty + 6, o.dots);
    }
    if (o.drape) {
      for (let i = 0; i < 8; i++) p.rect(9 + Math.floor(i / 2), ty + i, 3, 1, o.drape);
      if (o.drapeTrim) p.px(13, ty + 7, o.drapeTrim).px(14, ty + 7, o.drapeTrim);
    }
    // arm
    p.rect(ax, ty + 1, 2, sleeve === 'long' ? 5 : 2, armCol);
    p.rect(ax, ty + (sleeve === 'long' ? 6 : 3), 2, sleeve === 'long' ? 2 : 3, look.skin);
    if (o.bangles) p.rect(ax, ty + 5, 2, 1, o.bangles);
  } else {
    const swing = step;
    p.rect(8, ty, 8, 8, o.top);
    p.rect(8, ty, 1, 8, o.topShade);
    p.rect(15, ty, 1, 8, o.topShade);
    if (o.jacket) {
      p.rect(8, ty, 2, 8, o.jacket);
      p.rect(14, ty, 2, 8, o.jacket);
      if (o.accent) p.vline(10, ty + 1, 7, o.accent).vline(13, ty + 1, 7, o.accent);
    }
    if (!back && o.collar) {
      p.rect(10, ty, 4, 1, o.collar);
      p.px(11, ty + 1, o.collar).px(12, ty + 1, o.collar);
      if (!o.jacket) p.px(11, ty, look.skinShade).px(12, ty, look.skinShade);
    }
    if (o.accent && !o.jacket) p.rect(8, ty + 7, 8, 1, o.accent);
    if (o.dots) {
      p.px(9, ty + 2, o.dots).px(14, ty + 3, o.dots).px(11, ty + 4, o.dots).px(13, ty + 6, o.dots).px(9, ty + 6, o.dots);
    }
    if (o.drape) {
      // diagonal pallu / orna from shoulder to hip
      for (let i = 0; i < 8; i++) {
        const x = back ? 9 + Math.floor(i / 2) : 14 - Math.floor(i / 2);
        p.rect(x, ty + i, 3, 1, o.drape);
      }
      if (o.drapeTrim) {
        const x = back ? 9 : 16;
        p.px(x, ty + 7, o.drapeTrim).px(x + 1, ty + 7, o.drapeTrim).px(x + 2, ty + 7, o.drapeTrim);
      }
    }
    // arms
    const ay = ty + 1 + (swing > 0 ? 0 : 0);
    const lLen = 5 + (step === 1 ? 1 : 0);
    const rLen = 5 + (step === -1 ? 1 : 0);
    p.rect(6, ay, 2, sleeve === 'long' ? lLen : 2, armCol);
    p.rect(6, ay + (sleeve === 'long' ? lLen : 2), 2, sleeve === 'long' ? 2 : 3, look.skin);
    p.rect(16, ay, 2, sleeve === 'long' ? rLen : 2, armCol);
    p.rect(16, ay + (sleeve === 'long' ? rLen : 2), 2, sleeve === 'long' ? 2 : 3, look.skin);
    if (o.bangles) {
      p.rect(6, ay + (sleeve === 'long' ? lLen : 2) + 1, 2, 1, o.bangles);
      p.rect(16, ay + (sleeve === 'long' ? rLen : 2) + 1, 2, 1, o.bangles);
    }
  }

  // ---- head
  const rows = headRows(look, dir, frame === 3);
  p.art(HEAD_X, hy, rows, headPalette(look));

  if (look.hairStyle === 'fluffy' && dir !== 'up') {
    // messy curls poking out
    if (side) p.px(8, hy - 1, look.hair).px(11, hy - 1, look.hair).px(14, hy, look.hair).px(17, hy + 2, look.hair);
    else p.px(8, hy - 1, look.hair).px(11, hy - 1, look.hair).px(14, hy - 1, look.hair).px(5, hy + 2, look.hair).px(18, hy + 2, look.hair);
  }
  if (look.hairStyle === 'fluffy' && dir === 'up') {
    p.px(8, hy - 1, look.hair).px(11, hy - 1, look.hair).px(14, hy - 1, look.hair).px(5, hy + 2, look.hair).px(18, hy + 2, look.hair);
  }
  if (look.hairStyle === 'bun' && dir === 'up') {
    p.rect(10, hy - 2, 4, 3, look.hair);
  }

  // ---- face details
  if (dir === 'down') {
    if (look.bindi) p.px(11, hy + 4, look.bindi).px(12, hy + 4, look.bindi);
    if (look.tilak) p.vline(11, hy + 3, 3, look.tilak).vline(12, hy + 3, 3, look.tilak);
    if (look.glasses) {
      const g = '#e9eef5';
      p.hline(8, hy + 4, 8, g).hline(8, hy + 8, 8, g);
      p.vline(8, hy + 5, 3, g).vline(11, hy + 5, 3, g).vline(12, hy + 5, 3, g).vline(15, hy + 5, 3, g);
    }
  } else if (side) {
    if (look.bindi) p.px(8, hy + 4, look.bindi);
    if (look.tilak) p.vline(8, hy + 3, 3, look.tilak);
    if (look.glasses) {
      const g = '#e9eef5';
      p.hline(8, hy + 4, 4, g).hline(8, hy + 8, 4, g);
      p.vline(8, hy + 5, 3, g).vline(11, hy + 5, 3, g).vline(12, hy + 6, 1, g);
    }
  }
  if (look.gajra && dir !== 'up') {
    const c = look.gajra;
    if (side) p.px(15, hy + 3, c).px(16, hy + 4, c).px(16, hy + 6, c).px(15, hy + 7, c);
    else p.px(6, hy + 3, c).px(7, hy + 2, c).px(17, hy + 3, c).px(16, hy + 2, c);
  }
  if (look.gajra && dir === 'up') {
    const c = look.gajra;
    p.px(7, hy + 9, c).px(9, hy + 10, c).px(12, hy + 10, c).px(14, hy + 10, c).px(16, hy + 9, c);
  }

  // ---- headgear
  if (look.headgear === 'topor') {
    const w = '#fffaf0';
    const r = '#d8363f';
    const x = HEAD_X + 2;
    const y = hy - 6;
    p.art(x, y, [
      '...ww...',
      '..wrrw..',
      '..wwww..',
      '.wwrrww.',
      '.wwwwww.',
      'wwrrrrww',
      'wwwwwwww',
    ], { w, r });
    if (dir !== 'up') p.px(HEAD_X + 1, hy + 3, r).px(HEAD_X + 10, hy + 3, r);
  }
  if (look.headgear === 'mukut') {
    const w = '#fffaf0';
    const r = '#d8363f';
    const x = HEAD_X + 1;
    const y = hy - 5;
    p.art(x, y, [
      '..w.rr.w..',
      '.wwrrrrww.',
      '.wrwwwwrw.',
      'wwrrwwrrww',
      'rwrwrwrwrw',
    ], { w, r });
    if (dir === 'down') {
      // side strings + sindoor at the parting
      p.vline(HEAD_X, hy + 2, 5, w).vline(HEAD_X + 11, hy + 2, 5, w);
      p.px(HEAD_X + 5, hy + 1, r).px(HEAD_X + 6, hy + 1, r);
    }
  }

  p.outline(PAL.ink, FEET_Y);
  return p;
}

// ---------------------------------------------------------------- looks

const base = (over: Partial<Look>): Look => ({
  skin: PAL.skin,
  skinShade: PAL.skinShade,
  blush: PAL.blush,
  hair: PAL.hair,
  hairHi: PAL.hairHi,
  hairStyle: 'short',
  outfit: {
    kind: 'pants',
    top: '#ffffff',
    topShade: '#dddddd',
    bottom: '#444444',
    bottomShade: '#333333',
    shoe: '#33262a',
    sleeve: 'long',
  },
  ...over,
});

const MITHI: Record<MithiOutfit, Look> = {
  // Ch 1 — festive kameez for the school mela dance
  mela: base({
    hairStyle: 'wavy',
    bindi: '#e02b4f',
    gajra: PAL.marigold,
    outfit: {
      kind: 'dress',
      top: '#ec4a86',
      topShade: '#c53068',
      collar: PAL.marigold,
      accent: PAL.marigold,
      bottom: '#ec4a86',
      bottomShade: '#c53068',
      hem: '#ffd24f',
      shoe: '#7a2a3c',
      sleeve: 'short',
      bangles: '#ffd24f',
      dots: '#ffd24f',
    },
  }),
  // Ch 2 — sage-green floral kurti, flowing black orna
  beach: base({
    hairStyle: 'wavy',
    bindi: PAL.ink,
    outfit: {
      kind: 'dress',
      top: '#a9c98f',
      topShade: '#86a872',
      collar: '#f6f1dc',
      bottom: '#a9c98f',
      bottomShade: '#86a872',
      hem: '#f6f1dc',
      shoe: '#8a6a4a',
      sleeve: 'short',
      dots: '#ffffff',
      dotsBottom: '#fff6c9',
      drape: '#2b2535',
    },
  }),
  // Ch 3 — cream floral zip-hoodie, dark jeans
  campus: base({
    hairStyle: 'wavy',
    bindi: PAL.ink,
    outfit: {
      kind: 'pants',
      top: '#f5e6c8',
      topShade: '#dcc79f',
      collar: '#e8b7c6',
      accent: '#c9b48a',
      bottom: '#2f3f78',
      bottomShade: '#222e5c',
      shoe: '#f2f2f2',
      sleeve: 'long',
      dots: '#f08fb0',
    },
  }),
  // Ch 3 (UAP) — soft pink saree, magenta border
  saree: base({
    hairStyle: 'wavy',
    bindi: '#c9327c',
    outfit: {
      kind: 'saree',
      top: '#c9327c',
      topShade: '#a32364',
      bottom: '#f7b9cf',
      bottomShade: '#e79ab6',
      hem: '#c9327c',
      shoe: '#7a2a3c',
      sleeve: 'short',
      bangles: '#ffd24f',
      drape: '#f7b9cf',
      drapeTrim: '#c9327c',
    },
  }),
  // Ch 4A — maroon benarasi, silver border, veil and mukut
  bride: base({
    hairStyle: 'wavy',
    bindi: '#e02b4f',
    headgear: 'mukut',
    veil: '#b3203a',
    veilTrim: '#d9dde6',
    outfit: {
      kind: 'saree',
      top: '#7a1830',
      topShade: '#5c0f24',
      bottom: '#8a1c38',
      bottomShade: '#64122a',
      hem: '#d9dde6',
      shoe: '#5c0f24',
      sleeve: 'short',
      bangles: '#f2f2f2',
      drape: '#8a1c38',
      drapeTrim: '#d9dde6',
      dotsBottom: '#d9dde6',
    },
  }),
  // Ch 4B — maroon & royal blue saree, gold border
  home: base({
    hairStyle: 'wavy',
    bindi: '#e02b4f',
    outfit: {
      kind: 'saree',
      top: '#2f4fb3',
      topShade: '#223a8a',
      bottom: '#7a1830',
      bottomShade: '#5c0f24',
      hem: '#ffcf4a',
      shoe: '#5c0f24',
      sleeve: 'short',
      bangles: '#ffcf4a',
      drape: '#2f4fb3',
      drapeTrim: '#ffcf4a',
      dotsBottom: '#ffcf4a',
    },
  }),
};

const DIP: Record<DipOutfit, Look> = {
  // Ch 1 — school-boy shirt, no beard yet
  mela: base({
    hairStyle: 'fluffy',
    stubble: true,
    outfit: {
      kind: 'pants',
      top: '#eef4ff',
      topShade: '#c9d8ee',
      collar: '#8fb0e0',
      bottom: '#2c3560',
      bottomShade: '#1f2648',
      shoe: '#2a2026',
      sleeve: 'short',
    },
  }),
  // Ch 2 — casual mustard jacket over a white tee
  beach: base({
    hairStyle: 'fluffy',
    beard: true,
    outfit: {
      kind: 'pants',
      top: '#f7f3ea',
      topShade: '#d8d2c4',
      jacket: '#c98a3a',
      accent: '#8f5f22',
      bottom: '#3a4f86',
      bottomShade: '#2a3a66',
      shoe: '#e8e2d6',
      sleeve: 'long',
    },
  }),
  // Ch 3 — grey zip jacket over a dark shirt, clear glasses
  campus: base({
    hairStyle: 'fluffy',
    beard: true,
    glasses: true,
    outfit: {
      kind: 'pants',
      top: '#2a2d3a',
      topShade: '#1c1e28',
      jacket: '#6c7688',
      accent: '#c9d2e0',
      bottom: '#1f2540',
      bottomShade: '#161a30',
      shoe: '#d9d9d9',
      sleeve: 'long',
    },
  }),
  // Ch 4A — ivory punjabi + koti, topor, tilak
  groom: base({
    hairStyle: 'fluffy',
    beard: true,
    tilak: '#fffaf0',
    headgear: 'topor',
    outfit: {
      kind: 'pants',
      top: '#f6ecd4',
      topShade: '#ded0ac',
      collar: '#e8d9b0',
      jacket: '#efe0b8',
      accent: '#ffcf4a',
      bottom: '#f6ecd4',
      bottomShade: '#ded0ac',
      shoe: '#c9a36a',
      sleeve: 'long',
      dots: '#d9c58f',
    },
  }),
  // Ch 4B — sky-blue jersey with white/pink collar stripes
  home: base({
    hairStyle: 'fluffy',
    beard: true,
    outfit: {
      kind: 'pants',
      top: '#6ec1f0',
      topShade: '#4a9fd2',
      collar: '#ffffff',
      accent: '#f7a8c0',
      bottom: '#2a3358',
      bottomShade: '#1d2442',
      shoe: '#f2f2f2',
      sleeve: 'short',
      bareLegs: false,
    },
  }),
};

const NPC: Record<NpcOutfit, Look> = {
  vendor: base({
    hairStyle: 'short',
    stubble: true,
    outfit: {
      kind: 'dress',
      top: '#f3ead7',
      topShade: '#d6c9ac',
      collar: '#d8363f',
      bottom: '#f3ead7',
      bottomShade: '#d6c9ac',
      hem: '#d8363f',
      shoe: '#5c3824',
      sleeve: 'short',
      drape: '#d8363f',
    },
  }),
  guestA: base({
    hairStyle: 'bun',
    bindi: '#e02b4f',
    outfit: {
      kind: 'saree',
      top: '#c9327c',
      topShade: '#a32364',
      bottom: '#f2c14e',
      bottomShade: '#d9a43a',
      hem: '#c9327c',
      shoe: '#7a2a3c',
      sleeve: 'short',
      drape: '#f2c14e',
      drapeTrim: '#c9327c',
    },
  }),
  guestB: base({
    hairStyle: 'short',
    stubble: true,
    glasses: true,
    outfit: {
      kind: 'dress',
      top: '#e9eef5',
      topShade: '#c5cedb',
      collar: '#b9c3d2',
      bottom: '#e9eef5',
      bottomShade: '#c5cedb',
      hem: '#b9c3d2',
      shoe: '#4a3a34',
      sleeve: 'long',
    },
  }),
  guestC: base({
    hairStyle: 'bun',
    outfit: {
      kind: 'saree',
      top: '#3fb6a8',
      topShade: '#2a8f86',
      bottom: '#f6f1dc',
      bottomShade: '#ded6ba',
      hem: '#3fb6a8',
      shoe: '#5c3824',
      sleeve: 'short',
      drape: '#f6f1dc',
      drapeTrim: '#3fb6a8',
    },
  }),
  // Dip's father — cream panjabi, greying hair
  father: base({
    hairStyle: 'short',
    hair: '#4a4654',
    hairHi: '#7a7684',
    stubble: true,
    glasses: true,
    outfit: {
      kind: 'dress',
      top: '#f3ead7',
      topShade: '#d6c9ac',
      collar: '#e8dcc0',
      bottom: '#f3ead7',
      bottomShade: '#d6c9ac',
      hem: '#d9c9a0',
      shoe: '#5c3824',
      sleeve: 'long',
    },
  }),
  // Dip's mother — mustard-yellow tant saree with a red border
  mother: base({
    hairStyle: 'bun',
    hair: '#2a2330',
    hairHi: '#4a4254',
    bindi: '#e02b4f',
    outfit: {
      kind: 'saree',
      top: '#b3203a',
      topShade: '#8a1c38',
      bottom: '#f2c14e',
      bottomShade: '#d9a43a',
      hem: '#b3203a',
      shoe: '#7a2a3c',
      sleeve: 'short',
      bangles: '#ffd24f',
      drape: '#f2c14e',
      drapeTrim: '#b3203a',
    },
  }),
  // Mithi's father — pale blue panjabi, grey hair
  fatherB: base({
    hairStyle: 'short',
    hair: '#5a5666',
    hairHi: '#8a8696',
    outfit: {
      kind: 'dress',
      top: '#cfe0f5',
      topShade: '#a9c3ea',
      collar: '#f6f1dc',
      bottom: '#cfe0f5',
      bottomShade: '#a9c3ea',
      hem: '#f6f1dc',
      shoe: '#5c3824',
      sleeve: 'long',
      drape: '#f2c14e',
    },
  }),
  // Mithi's mother — bottle-green saree with a gold border
  motherB: base({
    hairStyle: 'bun',
    hair: '#231d2c',
    hairHi: '#3d3548',
    bindi: '#e02b4f',
    outfit: {
      kind: 'saree',
      top: '#b3203a',
      topShade: '#8a1c38',
      bottom: '#1f6b46',
      bottomShade: '#175236',
      hem: '#ffcf4a',
      shoe: '#7a2a3c',
      sleeve: 'short',
      bangles: '#ffcf4a',
      drape: '#1f6b46',
      drapeTrim: '#ffcf4a',
      dotsBottom: '#ffcf4a',
    },
  }),
  // the TSC cha-wala
  chaWala: base({
    hairStyle: 'short',
    stubble: true,
    outfit: {
      kind: 'dress',
      top: '#7a9fd6',
      topShade: '#5f83bd',
      collar: '#f6e7c8',
      bottom: '#7a9fd6',
      bottomShade: '#5f83bd',
      hem: '#f6e7c8',
      shoe: '#5c3824',
      sleeve: 'short',
      drape: '#f6e7c8',
    },
  }),
};

// ---------------------------------------------------------------- public

const cache = new Map<string, SpriteSet>();

function build(look: Look): SpriteSet {
  const frames = {} as Record<Dir, HTMLCanvasElement[]>;
  for (const d of DIRS) {
    const list: HTMLCanvasElement[] = [];
    for (let i = 0; i < 4; i++) {
      const art = d === 'right' ? drawChar(look, 'left', i).flipX() : drawChar(look, d, i);
      list.push(art.canvas);
    }
    frames[d] = list;
  }
  return { frames, ox: -SPR_W / 2, oy: -FEET_Y, hw: 5, hh: 4 };
}

function outfitOf(id: CharId, outfit: string): Look {
  if (id === 'mithi') return MITHI[outfit as MithiOutfit] ?? MITHI.mela;
  if (id === 'dip') return DIP[outfit as DipOutfit] ?? DIP.mela;
  return NPC[(outfit as NpcOutfit) in NPC ? (outfit as NpcOutfit) : 'guestA'];
}

/** Sprites for a character in a chapter outfit (cached). */
export function getSprites(id: CharId, outfit: string): SpriteSet {
  const key = `${id}:${outfit}`;
  let set = cache.get(key);
  if (!set) {
    set = build(outfitOf(id, outfit));
    cache.set(key, set);
  }
  return set;
}

/** A single frame as a canvas — handy for UI (title screen, gallery). */
export function getFrame(id: CharId, outfit: string, dir: Dir = 'down', frame = 0): HTMLCanvasElement {
  return getSprites(id, outfit).frames[dir][frame];
}

export function lookFor(id: CharId, outfit: string): Look {
  return outfitOf(id, outfit);
}
export type { Look, Outfit };
