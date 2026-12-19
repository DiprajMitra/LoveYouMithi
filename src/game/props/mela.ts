/** Chapter 1 — Swarupkati school mela props. */
import { PAL } from '../core/palette';
import { drawText, textWidth } from '../core/font';
import { defineProp } from './index';
import { BULBS, canopy, garland, lantern, lightString, stall, trunk } from './common';

function bulbRow(p: import('../core/pix').Pix, x0: number, y: number, count: number, gap: number, frame: number): void {
  for (let i = 0; i < count; i++) {
    const c = BULBS[i % BULBS.length];
    const lit = (i + frame) % 2 === 0;
    const x = x0 + i * gap;
    p.px(x, y, '#3a2f3f');
    p.rect(x, y + 1, 2, 2, c);
    if (lit) p.px(x, y + 1, '#fffbe0');
  }
}

defineProp('stage', {
  w: 112,
  h: 68,
  frames: 4,
  interval: 0.32,
  solid: [{ x: 2, y: 40, w: 108, h: 26 }],
  lights: [
    { x: 20, y: 46, r: 34, color: '#ffd86b' },
    { x: 56, y: 46, r: 40, color: '#ffb62e' },
    { x: 92, y: 46, r: 34, color: '#ffd86b' },
  ],
  draw(p, f) {
    // backdrop curtain
    p.rect(4, 6, 104, 40, '#8a1c38');
    for (let x = 6; x < 108; x += 6) {
      p.vline(x, 8, 38, '#6a1028');
      p.vline(x + 1, 8, 38, '#a82a48');
    }
    // tied side drapes
    p.rect(4, 8, 12, 38, '#b3203a').rect(96, 8, 12, 38, '#b3203a');
    p.rect(4, 28, 12, 3, '#ffcf4a').rect(96, 28, 12, 3, '#ffcf4a');
    // valance
    for (let x = 0; x < 112; x++) {
      const sc = x % 8;
      const drop = sc < 2 ? 6 : sc < 6 ? 8 : 7;
      p.vline(x, 0, drop, '#c73a1a');
      p.px(x, drop, '#ffcf4a');
    }
    p.hline(0, 0, 112, '#e8663a');
    // sign board
    const txt = 'SWARUPKATI';
    const tw = textWidth(txt);
    const bx = Math.round((112 - tw - 8) / 2);
    p.rect(bx, 12, tw + 8, 11, '#fff3d6');
    p.hline(bx, 12, tw + 8, '#e8cf9a').hline(bx, 22, tw + 8, '#e8cf9a');
    p.vline(bx, 13, 9, '#e8cf9a').vline(bx + tw + 7, 13, 9, '#e8cf9a');
    drawText(p, bx + 4, 15, txt, '#b3203a');
    // marigold garlands
    garland(p, 6, 9, bx - 2, 13, 5);
    garland(p, bx + tw + 10, 13, 105, 9, 5);
    garland(p, 16, 30, 40, 30, 4, true);
    garland(p, 72, 30, 96, 30, 4, true);
    // bulbs
    bulbRow(p, 6, 25, 17, 6, f);
    // floor
    p.rect(0, 44, 112, 5, '#e0b07a');
    p.hline(0, 44, 112, '#f3d09c');
    p.rect(0, 49, 112, 14, '#b98352');
    for (let x = 4; x < 112; x += 10) p.vline(x, 49, 14, '#96683e');
    p.rect(0, 63, 112, 4, '#7a4c2e');
    p.hline(0, 66, 112, '#5c3824');
    // diyas on the front edge
    for (const x of [8, 28, 56, 84, 104]) {
      p.rect(x - 1, 61, 3, 2, '#b5651d');
      const fl = (f + x) % 2 === 0;
      p.px(x, 60, '#ffd86b');
      p.px(x, 59, fl ? '#ff8a2a' : '#ffd86b');
    }
    p.outline(PAL.ink, 66);
  },
});

defineProp('fuchkaCart', {
  w: 60,
  h: 62,
  frames: 4,
  interval: 0.3,
  solid: [{ x: 6, y: 30, w: 48, h: 28 }],
  lights: [
    { x: 30, y: 30, r: 42, color: '#ffcf6b' },
    { x: 14, y: 18, r: 16, color: '#ff8fa3', flicker: 0.4 },
    { x: 46, y: 18, r: 16, color: '#8fe3ff', flicker: 0.4 },
  ],
  draw(p, f) {
    // umbrella
    for (let y = 0; y < 12; y++) {
      const half = Math.round(4 + y * 2.2);
      for (let x = 30 - half; x <= 30 + half; x++) {
        const stripe = Math.floor((x - (30 - half)) / 5) % 2 === 0;
        p.px(x, 2 + y, stripe ? '#e0354f' : '#fff8ee');
      }
    }
    p.hline(27, 1, 6, '#e0354f').px(30, 0, '#ffcf4a');
    for (let x = 3; x < 57; x++) {
      const sc = x % 5;
      p.px(x, 14, sc === 0 ? '#fff8ee' : '#c22a44');
    }
    // pole
    p.rect(29, 14, 2, 10, PAL.woodDark);
    // hanging bulbs
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 11;
      const c = BULBS[i % BULBS.length];
      p.vline(x, 15, 2, '#3a2f3f');
      p.rect(x - 1, 17, 3, 3, c);
      if ((i + f) % 2 === 0) p.px(x, 18, '#fffbe0');
    }
    // glass case full of fuchka
    p.rect(8, 24, 44, 9, '#d6f3f5');
    p.hline(8, 24, 44, '#ffffff').vline(8, 24, 9, '#ffffff');
    p.rect(8, 24, 44, 1, '#8a5a3a').rect(8, 32, 44, 1, '#8a5a3a');
    for (let i = 0; i < 6; i++) {
      const x = 11 + i * 7;
      p.rect(x, 28, 4, 4, '#d99a4e');
      p.hline(x + 1, 27, 2, '#f0b76a');
      p.px(x + 1, 28, '#fff3c9').px(x + 2, 29, '#7ab85a');
    }
    // cart body
    p.rect(6, 33, 48, 17, '#c98a4a');
    p.rect(6, 33, 48, 2, '#e0b07a');
    p.hline(6, 49, 48, '#8a5a3a');
    for (let x = 10; x < 54; x += 8) p.vline(x, 36, 13, '#a8733a');
    // sign
    const txt = 'FUCHKA';
    const tw = textWidth(txt);
    const sx = Math.round(30 - tw / 2) - 3;
    p.rect(sx, 37, tw + 6, 9, '#fff3d6');
    p.hline(sx, 37, tw + 6, '#e0354f').hline(sx, 45, tw + 6, '#e0354f');
    drawText(p, sx + 3, 39, txt, '#c22a44');
    // wheels
    for (const cx of [15, 45]) {
      p.disc(cx, 54, 5, 5, '#5c3824');
      p.disc(cx, 54, 3, 3, '#b98352');
      p.px(cx, 54, '#5c3824');
      p.px(cx - 3, 51, '#8a5a3a').px(cx + 3, 51, '#8a5a3a');
    }
    // handle
    p.rect(53, 38, 5, 2, '#5c3824');
    p.outline(PAL.ink, 58);
  },
});

defineProp('arch', {
  w: 88,
  h: 74,
  frames: 4,
  interval: 0.4,
  solid: [
    { x: 6, y: 46, w: 10, h: 26 },
    { x: 72, y: 46, w: 10, h: 26 },
  ],
  lights: [
    { x: 44, y: 26, r: 46, color: '#ffe9a8' },
    { x: 22, y: 40, r: 26, color: '#ffd86b', flicker: 0.5 },
    { x: 66, y: 40, r: 26, color: '#ffd86b', flicker: 0.5 },
  ],
  draw(p, f) {
    // leafy arch
    canopy(p, 44, 20, 40, 17, ['#6dba58', '#3b7a40', '#2a5a36'], 77);
    for (let i = 0; i < 16; i++) {
      const x = 8 + ((i * 37) % 72);
      const y = 8 + ((i * 53) % 20);
      p.px(x, y, i % 3 === 0 ? '#fff8ee' : i % 3 === 1 ? '#f7a8c0' : PAL.marigold);
      p.px(x + 1, y, i % 3 === 0 ? '#ffd0e0' : i % 3 === 1 ? '#ff8fb0' : '#ffd86b');
    }
    // woven pillars
    for (const px of [7, 73]) {
      p.rect(px, 26, 8, 46, '#b98352');
      for (let y = 28; y < 72; y += 4) p.hline(px, y, 8, '#8a5a3a');
      p.vline(px, 26, 46, '#d9a66b').vline(px + 7, 26, 46, '#6e4428');
      garland(p, px, 30, px + 7, 36, 2);
      garland(p, px, 48, px + 7, 54, 2);
      // flower bed at the base
      p.rect(px - 3, 66, 14, 6, '#3b7a40');
      for (let i = 0; i < 7; i++) {
        p.px(px - 2 + i * 2, 66 + (i % 2), i % 3 === 0 ? '#fff8ee' : i % 3 === 1 ? '#f25f7a' : PAL.marigold);
      }
    }
    // fairy lights following the arch
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const x = Math.round(6 + t * 76);
      const y = Math.round(30 - Math.sin(t * Math.PI) * 24);
      if (i % 2 === 0) {
        const lit = (i / 2 + f) % 2 === 0;
        p.px(x, y, lit ? '#fffbe0' : '#ffd86b');
        if (lit) p.px(x, y + 1, '#ffd86b');
      }
    }
    // hanging lanterns
    lantern(p, 26, 34, '#ff8a5c', f % 2 === 0);
    lantern(p, 44, 28, '#ffd86b', f % 2 === 1);
    lantern(p, 62, 34, '#ff8fa3', f % 2 === 0);
    p.vline(26, 30, 4, '#3a2f3f').vline(44, 24, 4, '#3a2f3f').vline(62, 30, 4, '#3a2f3f');
    p.outline(PAL.ink, 71);
  },
});

defineProp('tree', {
  w: 44,
  h: 56,
  solid: [{ x: 18, y: 42, w: 8, h: 13 }],
  draw(p) {
    trunk(p, 19, 30, 6, 25);
    canopy(p, 22, 19, 19, 17, ['#7cc764', '#3f8a45', '#2a5f38'], 12);
    p.outline(PAL.ink, 54);
  },
});

defineProp('treePink', {
  w: 44,
  h: 56,
  solid: [{ x: 18, y: 42, w: 8, h: 13 }],
  draw(p) {
    trunk(p, 19, 30, 6, 25);
    canopy(p, 22, 19, 19, 17, ['#ffd0e0', '#f08fb0', '#c9648a'], 31);
    for (let i = 0; i < 12; i++) p.px(8 + ((i * 29) % 28), 8 + ((i * 17) % 22), '#fff8ee');
    p.outline(PAL.ink, 54);
  },
});

defineProp('banyan', {
  w: 128,
  h: 96,
  solid: [{ x: 46, y: 66, w: 36, h: 28 }],
  draw(p) {
    // aerial roots
    for (const [x, len] of [[18, 34], [26, 26], [100, 30], [108, 38], [88, 20], [38, 18]] as const) {
      for (let y = 0; y < len; y++) p.px(x + (y % 5 === 0 ? 1 : 0), 44 + y, '#8a5a3a');
    }
    // trunk
    p.rect(50, 46, 28, 48, PAL.wood);
    p.rect(48, 60, 32, 34, PAL.wood);
    p.rect(46, 80, 36, 14, PAL.wood);
    p.vline(50, 48, 46, '#a06c46').vline(77, 48, 46, PAL.woodDark);
    for (const [x, y, c] of [[56, 60, '#6e4428'], [66, 70, '#6e4428'], [60, 84, '#6e4428'], [72, 88, '#6e4428'], [54, 74, '#a06c46']] as const) {
      p.rect(x, y, 2, 5, c);
    }
    // canopy
    canopy(p, 64, 28, 60, 26, ['#7cc764', '#3f8a45', '#2a5f38'], 5);
    canopy(p, 30, 34, 22, 14, ['#7cc764', '#3f8a45', '#2a5f38'], 6);
    canopy(p, 98, 34, 22, 14, ['#7cc764', '#3f8a45', '#2a5f38'], 7);
    p.outline(PAL.ink, 93);
  },
});

defineProp('pole', {
  w: 10,
  h: 50,
  solid: [{ x: 3, y: 38, w: 4, h: 11 }],
  draw(p) {
    p.rect(4, 4, 2, 45, PAL.wood);
    p.vline(4, 4, 45, '#b98352');
    p.rect(3, 48, 4, 2, PAL.woodDark);
    p.rect(3, 2, 4, 3, '#ffcf4a');
    p.px(4, 1, '#fffbe0').px(5, 1, '#fffbe0');
    p.outline(PAL.ink, 49);
  },
});

/** A sagging string of festival bulbs; place between two poles. */
defineProp('lights', {
  w: 64,
  h: 20,
  frames: 4,
  interval: 0.45,
  overlay: true,
  lights: [
    { x: 16, y: 10, r: 18, color: '#ffd86b' },
    { x: 48, y: 10, r: 18, color: '#ff9fc0' },
  ],
  draw(p, f) {
    lightString(p, 0, 1, 63, 1, 7, f);
  },
});

defineProp('lightsLong', {
  w: 96,
  h: 22,
  frames: 4,
  interval: 0.45,
  overlay: true,
  lights: [
    { x: 24, y: 12, r: 20, color: '#ffd86b' },
    { x: 48, y: 14, r: 20, color: '#8fe3ff' },
    { x: 72, y: 12, r: 20, color: '#ff9fc0' },
  ],
  draw(p, f) {
    lightString(p, 0, 1, 95, 1, 8, f);
  },
});

defineProp('stallToy', {
  w: 56,
  h: 52,
  frames: 3,
  interval: 0.5,
  solid: [{ x: 1, y: 36, w: 54, h: 15 }],
  lights: [{ x: 28, y: 30, r: 34, color: '#ffd86b' }],
  draw(p, f) {
    stall(p, { w: 56, h: 52, awning: ['#3fb6a8', '#fff8ee'], sign: 'TOYS', signColor: '#237a78', goods: 'toys', frame: f });
    bulbRow(p, 6, 22, 8, 6, f);
    p.outline(PAL.ink, 51);
  },
});

defineProp('stallSweet', {
  w: 56,
  h: 52,
  frames: 3,
  interval: 0.5,
  solid: [{ x: 1, y: 36, w: 54, h: 15 }],
  lights: [{ x: 28, y: 30, r: 34, color: '#ffb62e' }],
  draw(p, f) {
    stall(p, { w: 56, h: 52, awning: ['#f25f7a', '#ffe07a'], sign: 'SWEETS', signColor: '#c73a5c', goods: 'sweets', frame: f });
    bulbRow(p, 6, 22, 8, 6, f);
    p.outline(PAL.ink, 51);
  },
});

defineProp('stallBalloon', {
  w: 40,
  h: 60,
  frames: 3,
  interval: 0.6,
  solid: [{ x: 14, y: 48, w: 12, h: 11 }],
  lights: [{ x: 20, y: 26, r: 26, color: '#ff9fc0' }],
  draw(p, f) {
    const cols = ['#ff5f7a', '#ffd86b', '#8fe3ff', '#b9f27c', '#c79bff'];
    for (let i = 0; i < 5; i++) {
      const bx = 7 + i * 6 + (i % 2) * 2;
      const by = 6 + (i % 3) * 7 + (f === i % 3 ? 1 : 0);
      p.disc(bx, by, 4, 5, cols[i]);
      p.px(bx - 1, by - 2, '#ffffff');
      p.vline(bx, by + 5, 22 - by, '#c9c2d4');
    }
    p.rect(15, 44, 10, 14, '#b98352');
    p.hline(15, 44, 10, '#e0b07a');
    p.rect(17, 47, 6, 4, '#fff3d6');
    drawText(p, 19, 48, '5', '#c22a44');
    p.outline(PAL.ink, 57);
  },
});

defineProp('bush', {
  w: 24,
  h: 16,
  solid: [{ x: 2, y: 8, w: 20, h: 7 }],
  draw(p) {
    canopy(p, 12, 8, 10, 6, ['#7cc764', '#3f8a45', '#2a5f38'], 41);
    for (const [x, y] of [[5, 7], [12, 4], [18, 8], [9, 10]] as const) p.px(x, y, '#f7a8c0');
    p.outline(PAL.ink, 15);
  },
});

defineProp('bench', {
  w: 32,
  h: 22,
  solid: [{ x: 1, y: 10, w: 30, h: 11 }],
  draw(p) {
    p.rect(2, 2, 28, 3, '#b98352').rect(2, 6, 28, 2, '#a06c46');
    p.hline(2, 2, 28, '#d9a66b');
    p.rect(1, 11, 30, 3, '#c98a4a');
    p.hline(1, 11, 30, '#e0b07a');
    p.rect(3, 14, 2, 7, PAL.woodDark).rect(27, 14, 2, 7, PAL.woodDark);
    p.outline(PAL.ink, 20);
  },
});

defineProp('signMela', {
  w: 34,
  h: 30,
  solid: [{ x: 14, y: 18, w: 6, h: 11 }],
  draw(p) {
    p.rect(15, 12, 4, 17, PAL.woodDark);
    p.rect(2, 2, 30, 13, '#c98a4a');
    p.hline(2, 2, 30, '#e0b07a').hline(2, 14, 30, '#8a5a3a');
    drawText(p, Math.round(17 - textWidth('MELA') / 2), 6, 'MELA', '#fff3d6');
    p.px(4, 4, '#ffcf4a').px(29, 4, '#ffcf4a').px(4, 12, '#ffcf4a').px(29, 12, '#ffcf4a');
    p.outline(PAL.ink, 28);
  },
});

defineProp('school', {
  w: 192,
  h: 84,
  solid: [{ x: 0, y: 44, w: 192, h: 38 }],
  lights: [
    { x: 30, y: 50, r: 30, color: '#ffd86b' },
    { x: 96, y: 56, r: 36, color: '#ffcf6b' },
    { x: 162, y: 50, r: 30, color: '#ffd86b' },
  ],
  draw(p) {
    // roof
    for (let y = 0; y < 16; y++) {
      const inset = Math.round((16 - y) * 0.8);
      p.hline(inset, y, 192 - inset * 2, y % 3 === 0 ? '#c9463a' : '#b0382f');
    }
    p.hline(12, 0, 168, '#e86a58');
    // walls
    p.rect(4, 16, 184, 62, '#f6e7c8');
    p.rect(4, 16, 184, 3, '#d9c39a');
    p.rect(4, 76, 184, 4, '#c9b08a');
    for (let x = 4; x < 188; x += 46) p.rect(x, 16, 4, 62, '#e8d5ac');
    p.rect(184, 16, 4, 62, '#e8d5ac');
    // windows
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 29 + (i >= 3 ? 6 : 0);
      if (i === 2 || i === 3) continue;
      p.rect(x, 30, 16, 22, '#3a2a44');
      p.rect(x + 1, 31, 14, 20, i % 2 === 0 ? '#ffd86b' : '#ffb62e');
      p.rect(x + 1, 31, 14, 6, '#ffe9a8');
      p.vline(x + 8, 31, 20, '#8a5a3a').hline(x + 1, 41, 14, '#8a5a3a');
      p.rect(x - 1, 52, 18, 2, '#d9c39a');
    }
    // door + sign
    const txt = 'SWARUPKATI SCHOOL';
    const tw = textWidth(txt);
    const sx = Math.round(96 - tw / 2) - 4;
    p.rect(sx, 20, tw + 8, 11, '#fffaf0');
    p.hline(sx, 20, tw + 8, '#b3203a').hline(sx, 30, tw + 8, '#b3203a');
    drawText(p, sx + 4, 23, txt, '#b3203a');
    p.rect(82, 40, 28, 38, '#7a4c2e');
    p.rect(84, 42, 11, 36, '#8a5a3a').rect(97, 42, 11, 36, '#8a5a3a');
    p.px(93, 60, '#ffcf4a').px(99, 60, '#ffcf4a');
    p.rect(78, 76, 36, 4, '#d9c39a');
    p.rect(76, 80, 40, 4, '#c9b08a');
    // flag
    p.rect(168, 0, 1, 22, '#d9d2c4');
    p.rect(169, 1, 14, 9, '#0f7a4a');
    p.disc(176, 5, 2, 2, '#e0354f');
    p.outline(PAL.ink, 82);
  },
});

/** A small scatter of marigold petals on the ground. */
defineProp('petals', {
  w: 16,
  h: 10,
  draw(p) {
    const pts = [[2, 3], [6, 6], [10, 2], [13, 6], [4, 8], [9, 8]] as const;
    pts.forEach(([x, y], i) => p.px(x, y, i % 3 === 0 ? '#ffd86b' : i % 3 === 1 ? PAL.marigold : '#f25f7a'));
  },
});
