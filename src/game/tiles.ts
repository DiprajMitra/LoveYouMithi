/**
 * Environment tiles (16x16) and tiny sprites (icons, particles).
 * Big multi-tile props live in props.ts and are registered here too.
 */
import { Pix, rng } from './core/pix';
import { PAL } from './core/palette';

export const TILE = 16;

export interface TileAnim {
  frames: HTMLCanvasElement[];
  interval: number;
}

type Draw = (p: Pix, v: number) => void;

function fillNoise(p: Pix, seed: number, dark: string, light: string, nDark: number, nLight: number): void {
  const r = rng(seed);
  for (let i = 0; i < nDark; i++) p.px((r() * 16) | 0, (r() * 16) | 0, dark);
  for (let i = 0; i < nLight; i++) p.px((r() * 16) | 0, (r() * 16) | 0, light);
}

const TILES: Record<string, { variants: number; draw: Draw }> = {
  grass: {
    variants: 4,
    draw(p, v) {
      p.rect(0, 0, 16, 16, PAL.grass);
      fillNoise(p, 101 + v * 17, PAL.grassDark, PAL.grassLight, 16, 10);
      const r = rng(700 + v * 31);
      for (let i = 0; i < 3; i++) {
        const x = (r() * 14) | 0;
        const y = (r() * 12) | 0;
        p.px(x, y, PAL.grassLight).px(x + 1, y + 1, PAL.grassLight).px(x, y + 2, PAL.grassDark);
      }
      if (v === 2) {
        for (const [x, y, c] of [[3, 4, '#fff8ee'], [11, 9, '#ffe07a'], [7, 13, '#ffd0e0']] as const) {
          p.px(x, y, PAL.marigold).px(x - 1, y, c).px(x + 1, y, c).px(x, y - 1, c).px(x, y + 1, c);
        }
      }
      if (v === 3) {
        for (const [x, y] of [[2, 2], [9, 6], [5, 11], [13, 13]] as const) p.px(x, y, '#ffffff').px(x + 1, y, '#ffffff');
      }
    },
  },
  dirt: {
    variants: 3,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#c99a62');
      fillNoise(p, 211 + v * 13, '#b0824c', '#dbb27a', 18, 12);
      const r = rng(900 + v);
      for (let i = 0; i < 2; i++) {
        const x = (r() * 14) | 0;
        const y = (r() * 14) | 0;
        p.px(x, y, '#e8cb9a').px(x + 1, y, '#a3743f');
      }
    },
  },
  sand: {
    variants: 3,
    draw(p, v) {
      p.rect(0, 0, 16, 16, PAL.sand);
      fillNoise(p, 307 + v * 7, PAL.sandDark, '#fbe9c0', 14, 12);
      if (v === 2) p.px(4, 5, '#fff8ee').px(11, 12, '#fff8ee').px(12, 12, '#c9a86a');
    },
  },
  pave: {
    variants: 2,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#8f8799');
      for (let y = 0; y < 16; y += 8) {
        const off = (y / 8) % 2 === 0 ? 0 : 8;
        for (let x = -8; x < 16; x += 16) {
          const bx = x + off;
          p.hline(bx, y, 16, '#6f687a').vline(bx, y, 8, '#6f687a');
          p.hline(bx + 1, y + 1, 14, v === 0 ? '#a39bad' : '#9a91a6');
          p.px(bx + 3, y + 4, '#857d90').px(bx + 10, y + 6, '#b1aab9');
        }
      }
    },
  },
  planks: {
    variants: 2,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#b98352');
      for (let y = 0; y < 16; y += 4) {
        p.hline(0, y + 3, 16, '#8a5a3a');
        p.hline(0, y, 16, '#cb9a66');
      }
      p.vline(v === 0 ? 5 : 11, 0, 3, '#8a5a3a').vline(v === 0 ? 13 : 3, 4, 3, '#8a5a3a');
      p.vline(v === 0 ? 8 : 6, 8, 3, '#8a5a3a').vline(v === 0 ? 2 : 14, 12, 3, '#8a5a3a');
    },
  },
  brick: {
    variants: 2,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#d9c3a4');
      for (let row = 0; row < 4; row++) {
        const y = row * 4;
        const off = row % 2 === 0 ? 0 : 4;
        for (let i = -1; i < 3; i++) {
          const x = i * 8 + off;
          const c = (row + i + v) % 3 === 0 ? PAL.brickLight : (row + i) % 2 === 0 ? PAL.brick : PAL.brickDark;
          p.rect(x, y, 7, 3, c);
          p.hline(x, y, 7, '#e08a66');
          p.px(x + 2, y + 2, PAL.brickDark);
        }
      }
    },
  },
  brickTop: {
    variants: 1,
    draw(p) {
      p.rect(0, 0, 16, 16, '#c9b79c');
      p.rect(0, 0, 16, 3, '#e8dcc6');
      p.hline(0, 3, 16, '#a8967a');
      for (let x = 0; x < 16; x += 8) p.vline(x + 3, 0, 3, '#b8a88c');
      p.hline(0, 15, 16, '#a8967a');
    },
  },
  pinkWall: {
    variants: 1,
    draw(p) {
      p.rect(0, 0, 16, 16, '#f9cbd8');
      for (let x = 1; x < 16; x += 4) p.vline(x, 0, 16, '#f4bccd');
      for (let x = 3; x < 16; x += 8) p.px(x, 5, '#fde3ea').px(x, 12, '#fde3ea');
    },
  },
  pinkWallTop: {
    variants: 1,
    draw(p) {
      p.rect(0, 0, 16, 16, '#fdf1f4');
      p.rect(0, 0, 16, 3, '#fffafc');
      p.hline(0, 3, 16, '#f1b3c6');
      p.hline(0, 15, 16, '#f7dfe6');
      for (let x = 0; x < 16; x += 8) p.vline(x, 0, 3, '#f7dfe6');
    },
  },
  pinkBase: {
    variants: 1,
    draw(p) {
      p.rect(0, 0, 16, 16, '#f9cbd8');
      for (let x = 1; x < 16; x += 4) p.vline(x, 0, 10, '#f4bccd');
      p.rect(0, 9, 16, 2, '#fff4f6');
      p.hline(0, 11, 16, '#e59db3');
      p.rect(0, 12, 16, 4, '#c98a72');
      p.hline(0, 15, 16, '#a86f5c');
    },
  },
  floor: {
    variants: 2,
    draw(p, v) {
      // warm wooden boards
      p.rect(0, 0, 16, 16, '#d9a877');
      for (let y = 0; y < 16; y += 4) {
        p.hline(0, y + 3, 16, '#c08a5c');
        p.hline(0, y, 16, '#e8bd8e');
        p.vline(v === 0 ? 5 : 11, y, 3, '#c08a5c');
        p.vline(v === 0 ? 12 : 3, y + 4, 3, '#c08a5c');
      }
      p.px(2, 2, '#c08a5c').px(9, 10, '#f0cba0').px(14, 6, '#c08a5c');
    },
  },
  rug: {
    variants: 1,
    draw(p) {
      // a pink runner with a gold border, so it tiles into one long rug
      p.rect(0, 0, 16, 16, '#f6a8b6');
      p.vline(1, 0, 16, '#ffcf4a').vline(14, 0, 16, '#ffcf4a');
      p.vline(2, 0, 16, '#e8788a').vline(13, 0, 16, '#e8788a');
      p.vline(0, 0, 16, '#d9a43a').vline(15, 0, 16, '#d9a43a');
      // little flower motif
      const f = ['.m.', 'mmm', '.m.'];
      for (const [fx, fy] of [[5, 3], [8, 10]] as const) {
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (f[j][i] === 'm') p.px(fx + i, fy + j, '#fff8ee');
        p.px(fx + 1, fy + 1, '#ffd86b');
      }
    },
  },
  dark: {
    variants: 1,
    draw(p) {
      p.rect(0, 0, 16, 16, '#171426');
    },
  },
  // Kuakata: warm golden sand with ripples
  beachSand: {
    variants: 4,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#f2cf8e');
      fillNoise(p, 401 + v * 11, '#e2b873', '#fbe6b8', 14, 12);
      for (let y = 3 + (v % 2) * 2; y < 16; y += 6) {
        for (let x = 0; x < 16; x++) {
          const w = Math.sin((x + v * 3) * 0.8 + y);
          if (w > 0.5) p.px(x, y, '#e9c27f');
        }
      }
      if (v === 3) p.px(5, 9, '#fff8ee').px(11, 4, '#fff8ee');
    },
  },
  // sand the last wave left dark and shiny
  wetSand: {
    variants: 3,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#c9a468');
      fillNoise(p, 431 + v * 9, '#b8925a', '#d9b877', 12, 8);
      for (let x = 0; x < 16; x++) {
        if ((x + v * 5) % 7 < 3) p.px(x, 2 + ((x * 3) % 5), '#e6d2a4');
      }
    },
  },
  // misty Dhaka grass
  grassMist: {
    variants: 4,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#4f8a5c');
      fillNoise(p, 461 + v * 13, '#427a52', '#6aa070', 14, 8);
      if (v === 2) {
        for (const [x, y] of [[3, 5], [10, 11]] as const) p.px(x, y, '#f2f6f0').px(x + 1, y, '#f2f6f0');
      }
    },
  },
  // paved road
  road: {
    variants: 2,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#4a4f66');
      fillNoise(p, 491 + v * 7, '#3f445a', '#565c76', 12, 8);
      if (v === 1) p.hline(3, 8, 6, '#e9e2c8');
    },
  },
  // temple courtyard stone
  stone: {
    variants: 3,
    draw(p, v) {
      p.rect(0, 0, 16, 16, '#8f7f78');
      p.hline(0, 15, 16, '#6f615c');
      p.vline(v === 1 ? 7 : 0, 0, 15, '#6f615c');
      p.hline(0, 0, 16, '#a3928a');
      fillNoise(p, 521 + v * 5, '#7d6f69', '#9c8d85', 8, 6);
    },
  },
};

const ANIMS: Record<string, { frames: number; interval: number; draw: Draw }> = {
  water: {
    frames: 4,
    interval: 0.28,
    draw(p, f) {
      p.rect(0, 0, 16, 16, PAL.ocean);
      for (let y = 0; y < 16; y += 4) {
        for (let x = 0; x < 16; x++) {
          const w = Math.sin((x + f * 2 + y * 3) * 0.8);
          if (w > 0.9) p.px(x, y, PAL.oceanFoam);
          else if (w > 0.55) p.px(x, y + 1, '#6db9e8');
          else if (w < -0.8) p.px(x, y + 2, PAL.oceanDeep);
        }
      }
      p.px((3 + f * 4) % 16, 6, '#ffffff').px((11 + f * 3) % 16, 13, '#ffffff');
    },
  },
  waterDeep: {
    frames: 4,
    interval: 0.34,
    draw(p, f) {
      p.rect(0, 0, 16, 16, PAL.oceanDeep);
      for (let y = 0; y < 16; y += 5) {
        for (let x = 0; x < 16; x++) {
          const w = Math.sin((x + f * 2 + y * 2) * 0.7);
          if (w > 0.85) p.px(x, y + 1, '#3a8fc9');
          else if (w < -0.7) p.px(x, y + 3, '#174a7c');
        }
      }
    },
  },
  // shallow turquoise surf with a foam line that rolls in and out
  surf: {
    frames: 8,
    interval: 0.16,
    draw(p, f) {
      const phase = (f / 8) * Math.PI * 2;
      p.rect(0, 0, 16, 16, '#5fd0c8');
      for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
          const w = Math.sin((x * 0.9 + y * 0.6) * 1.1 + phase);
          if (w > 0.8) p.px(x, y, '#b8f0e8');
          else if (w < -0.7) p.px(x, y, '#3fb6b0');
        }
      }
    },
  },
  lake: {
    frames: 4,
    interval: 0.4,
    draw(p, f) {
      p.rect(0, 0, 16, 16, '#1d2452');
      for (let y = 0; y < 16; y += 4) {
        for (let x = 0; x < 16; x++) {
          const w = Math.sin((x + f * 2 + y * 5) * 0.9);
          if (w > 0.92) p.px(x, y, '#ffcf6b');
          else if (w > 0.6) p.px(x, y + 1, '#2f3d82');
        }
      }
    },
  },
};

const tileCache = new Map<string, HTMLCanvasElement>();
const animCache = new Map<string, TileAnim>();

export function tile(name: string, variant = 0): HTMLCanvasElement {
  const def = TILES[name];
  if (!def) throw new Error(`unknown tile ${name}`);
  const v = ((variant % def.variants) + def.variants) % def.variants;
  const key = `${name}:${v}`;
  let c = tileCache.get(key);
  if (!c) {
    const p = new Pix(TILE, TILE);
    def.draw(p, v);
    c = p.canvas;
    tileCache.set(key, c);
  }
  return c;
}

export function tileVariants(name: string): number {
  return TILES[name]?.variants ?? 1;
}

export function tileAnim(name: string): TileAnim {
  const def = ANIMS[name];
  if (!def) throw new Error(`unknown anim tile ${name}`);
  let a = animCache.get(name);
  if (!a) {
    const frames: HTMLCanvasElement[] = [];
    for (let i = 0; i < def.frames; i++) {
      const p = new Pix(TILE, TILE);
      def.draw(p, i);
      frames.push(p.canvas);
    }
    a = { frames, interval: def.interval };
    animCache.set(name, a);
  }
  return a;
}

export function hasTileAnim(name: string): boolean {
  return name in ANIMS;
}

// ---------------------------------------------------------------- icons

const ICONS: Record<string, { art: string[]; pal: Record<string, string> }> = {
  heart: {
    art: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    pal: { r: PAL.heart, R: '#ffb3c4' },
  },
  heartSmall: {
    art: ['.r.r.', 'rrrrr', '.rrr.', '..r..'],
    pal: { r: PAL.heart },
  },
  note: {
    art: ['..nnn', '..n.n', '..n.n', 'nnn.n', 'nnnnn', '.nnn.'],
    pal: { n: '#ffe07a' },
  },
  notePink: {
    art: ['..nnn', '..n.n', '..n.n', 'nnn.n', 'nnnnn', '.nnn.'],
    pal: { n: '#ff9fc0' },
  },
  sparkle: {
    art: ['..w..', '..w..', 'wwwww', '..w..', '..w..'],
    pal: { w: '#fff8d6' },
  },
  star: {
    art: ['..y..', '.yyy.', 'yyyyy', '.yyy.', 'y.y.y'],
    pal: { y: '#ffe07a' },
  },
  sweat: {
    art: ['.b.', '.b.', 'bbb', 'bwb', '.b.'],
    pal: { b: '#8fd0f5', w: '#ffffff' },
  },
  exclaim: {
    art: ['yyy', 'yyy', 'yyy', 'yyy', 'yyy', '...', 'yyy'],
    pal: { y: '#ffe07a' },
  },
  petal: {
    art: ['.pp', 'ppp', 'pp.'],
    pal: { p: '#f7a8c0' },
  },
  petalGold: {
    art: ['.pp', 'ppp', 'pp.'],
    pal: { p: PAL.marigold },
  },
  petalRed: {
    art: ['.pp', 'ppp', 'pp.'],
    pal: { p: '#e0354f' },
  },
  smoke: {
    art: ['.ss.', 'ssss', 'ssss', '.ss.'],
    pal: { s: '#e8e4ee' },
  },
  shell: {
    art: ['..wwww..', '.wWwwWw.', 'wwWwwWww', 'wWwwwwWw', '.wwwwww.', '..wppw..'],
    pal: { w: '#ffe9e0', W: '#ffffff', p: '#f7a8c0' },
  },
  cup: {
    art: ['.ssss..', 'wssssww', 'wsssssw', 'wsssssw', '.wwww..', '.wwww..'],
    pal: { s: '#c98a4a', w: '#fff8ee' },
  },
  sparklePink: {
    art: ['..w..', '..w..', 'wwwww', '..w..', '..w..'],
    pal: { w: '#ffb3d0' },
  },
  soundOn: {
    art: ['...w...', '..ww.w.', 'wwww..w', 'wwww..w', 'wwww..w', '..ww.w.', '...w...'],
    pal: { w: '#fff8ee' },
  },
  soundOff: {
    art: ['...w...', '..ww...', 'wwww.r.', 'wwww..r', 'wwww.r.', '..ww...', '...w...'],
    pal: { w: '#fff8ee', r: '#ff8fa3' },
  },
  menu: {
    art: ['wwwwwww', '.......', 'wwwwwww', '.......', 'wwwwwww'],
    pal: { w: '#fff8ee' },
  },
  camera: {
    art: ['..www..', 'wwwwwww', 'wkkkkw.', 'wkwwkw.', 'wkkkkw.', 'wwwwwww'],
    pal: { w: '#fff8ee', k: '#3a2f3f' },
  },
  shellGlow: {
    art: ['..wwww..', '.wWwwWw.', 'wwWwwWww', 'wWwwwwWw', '.wwwwww.', '..wppw..'],
    pal: { w: '#fff3e0', W: '#ffffff', p: '#f7a8c0' },
  },
  gull: {
    art: ['ww...ww', 'w.w.w.w', '..www..'],
    pal: { w: '#fff8ee' },
  },
  replay: {
    art: ['..www..', '.w...w.', 'w.....w', 'w...www', 'w....w.', '.w..w..', '..ww...'],
    pal: { w: '#fff8ee' },
  },
  lock: {
    art: ['..kkk..', '.k...k.', '.k...k.', 'kkkkkkk', 'kkkykkk', 'kkkykkk', 'kkkkkkk'],
    pal: { k: '#3a2f3f', y: '#ffd86b' },
  },
  phoneRing: {
    art: [
      '..kkkkkk..',
      '.kwwwwwwk.',
      '.kwggggwk.',
      '.kwgwwgwk.',
      '.kwggggwk.',
      '.kwwwwwwk.',
      '.kwggwwkk.',
      '.kwwwwwwk.',
      '..kkkkkk..',
    ],
    pal: { k: '#2a2438', w: '#fff8ee', g: '#3fb6a8' },
  },
};

const iconCache = new Map<string, HTMLCanvasElement>();

export function icon(name: string): HTMLCanvasElement {
  let c = iconCache.get(name);
  if (!c) {
    const def = ICONS[name];
    if (!def) throw new Error(`unknown icon ${name}`);
    const w = Math.max(...def.art.map((r) => r.length));
    const p = new Pix(w, def.art.length);
    p.art(0, 0, def.art, def.pal);
    c = p.canvas;
    iconCache.set(name, c);
  }
  return c;
}

/** Fuchka plate — used in the eating cutscene and as a prop on the cart. */
export function fuchkaPlate(): HTMLCanvasElement {
  const p = new Pix(18, 12);
  p.art(0, 0, [
    '....oo....oo....',
    '...oOoo..oOoo...',
    '..oooooooooooo..',
    '.owwwwwwwwwwwwo.',
    'owwwwwwwwwwwwwwo',
    '.owwwwwwwwwwwwo.',
    '..oooooooooooo..',
  ], { o: '#8a5a3a', O: '#fff3c9', w: '#f6efe2' });
  p.art(3, 3, [
    '..f..f..f.',
    '.fFf.fFf..',
    '..f..f..f.',
  ], { f: '#d99a4e', F: '#7ab85a' });
  p.px(9, 5, '#c0392b').px(10, 5, '#c0392b');
  return p.canvas;
}

// ---------------------------------------------------------------- preview

export function previewNames(): string[] {
  return [...Object.keys(TILES), ...Object.keys(ANIMS), ...Object.keys(ICONS), 'fuchkaPlate'];
}

export function previewGet(name: string): HTMLCanvasElement | HTMLCanvasElement[] {
  if (name in ANIMS) return tileAnim(name).frames;
  if (name in ICONS) return icon(name);
  if (name === 'fuchkaPlate') return fuchkaPlate();
  return Array.from({ length: tileVariants(name) }, (_, i) => tile(name, i));
}
