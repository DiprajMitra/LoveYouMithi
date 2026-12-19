/** Chapter 2 & 3 props — Kuakata beach, Hatirjhil, Zia Udyan, Dhaka stalls. */
import { Pix, rng } from '../core/pix';
import { PAL } from '../core/palette';
import { drawText, textWidth } from '../core/font';
import { defineProp } from './index';
import { BULBS, canopy, garland, lightString, stall, trunk } from './common';

function bulbRow(p: Pix, x0: number, y: number, count: number, gap: number, frame: number): void {
  for (let i = 0; i < count; i++) {
    const c = BULBS[i % BULBS.length];
    const lit = (i + frame) % 2 === 0;
    const x = x0 + i * gap;
    p.px(x, y, '#3a2f3f');
    p.rect(x, y + 1, 2, 2, c);
    if (lit) p.px(x, y + 1, '#fffbe0');
  }
}

// ---------------------------------------------------------------- beach

defineProp('palm', {
  w: 56,
  h: 64,
  frames: 4,
  interval: 0.45,
  solid: [{ x: 25, y: 50, w: 8, h: 13 }],
  draw(p, f) {
    // the crown leans a little with each frame so the tree sways
    const lean = [0, 1, 0, -1][f % 4];
    // trunk: a gentle S-curve
    for (let i = 0; i < 46; i++) {
      const t = i / 45;
      const x = Math.round(26 + Math.sin(t * 2.4) * 3 + lean * t * 2);
      const y = 62 - i;
      p.rect(x, y, 5, 1, i % 5 === 0 ? '#7a4c2e' : PAL.wood);
      p.px(x, y, '#c99a4a');
      p.px(x + 4, y, '#5c3824');
    }
    const cx = 28 + Math.round(Math.sin(2.4) * 3) + lean * 2;
    const cy = 17;
    // fronds: [dx, dy, length]; they arc up, then droop
    const fronds: Array<[number, number, number]> = [
      [-1, -0.35, 21],
      [1, -0.35, 21],
      [-0.55, -0.8, 15],
      [0.55, -0.8, 15],
      [-1, 0.25, 17],
      [1, 0.25, 17],
      [0, -1, 9],
    ];
    for (const [dx, dy, len] of fronds) {
      for (let i = 1; i <= len; i++) {
        const t = i / len;
        const x = Math.round(cx + dx * i);
        const y = Math.round(cy + dy * i + t * t * 8);
        p.rect(x - 1, y, 3, 2, '#2f6b46');
        p.hline(x - 1, y, 3, '#5fa052');
        if (i > 3 && i % 2 === 0) p.vline(x, y + 2, 2, '#1f4a35');
      }
    }
    // coconuts
    p.rect(cx - 3, cy + 1, 3, 3, '#5c3824').rect(cx + 1, cy + 2, 3, 3, '#5c3824');
    p.px(cx - 3, cy + 1, '#8a5a3a').px(cx + 1, cy + 2, '#8a5a3a');
    p.outline(PAL.ink, 62);
  },
});

defineProp('umbrella', {
  w: 44,
  h: 44,
  frames: 3,
  interval: 0.6,
  solid: [{ x: 20, y: 32, w: 4, h: 11 }],
  draw(p, f) {
    p.rect(21, 12, 2, 31, '#fff8ee');
    for (let y = 0; y < 10; y++) {
      const half = Math.round(3 + y * 1.9);
      for (let x = 22 - half; x <= 22 + half; x++) {
        const stripe = Math.floor((x - (22 - half)) / 4) % 2 === 0;
        p.px(x, 2 + y, stripe ? '#3fb6a8' : '#fff8ee');
      }
    }
    p.px(22, 1, '#ffcf4a');
    // little table with a drink
    p.rect(28, 30, 10, 2, '#e0b07a');
    p.rect(32, 32, 2, 9, '#8a5a3a');
    p.rect(30, 26, 3, 4, '#f25f7a');
    p.px(31, 24, '#ffffff');
    p.px(36, 27 + (f % 2), '#ffffff');
    p.outline(PAL.ink, 42);
  },
});

defineProp('boat', {
  w: 56,
  h: 28,
  frames: 4,
  interval: 0.5,
  solid: [{ x: 6, y: 12, w: 44, h: 14 }],
  draw(p, f) {
    const bob = f % 2;
    for (let y = 0; y < 9; y++) {
      const inset = Math.round(y * 0.9);
      p.hline(4 + inset, 12 + y + bob, 48 - inset * 2, y === 0 ? '#e0b07a' : y > 6 ? '#5c3824' : '#b98352');
    }
    p.hline(6, 13 + bob, 44, '#f3d09c');
    // cabin
    p.rect(20, 4 + bob, 16, 9, '#e0354f');
    p.rect(22, 6 + bob, 4, 4, '#ffe9a8').rect(30, 6 + bob, 4, 4, '#ffe9a8');
    p.rect(19, 2 + bob, 18, 2, '#fff8ee');
    p.rect(27, 0 + bob, 2, 2, '#ffcf4a');
    // stripe
    for (let x = 8; x < 48; x += 4) p.px(x, 17 + bob, '#fff8ee');
    p.outline(PAL.ink, 20 + bob);
  },
});

defineProp('crab', {
  w: 12,
  h: 8,
  frames: 2,
  interval: 0.4,
  draw(p, f) {
    p.rect(3, 3, 6, 3, '#e8663a');
    p.px(2, 2 + f, '#e8663a').px(9, 2 + (1 - f), '#e8663a');
    p.px(2, 6 - f, '#c9463a').px(9, 6 - (1 - f), '#c9463a');
    p.px(4, 2, '#231a2e').px(7, 2, '#231a2e');
  },
});

defineProp('beachHut', {
  w: 64,
  h: 56,
  solid: [{ x: 4, y: 30, w: 56, h: 24 }],
  lights: [{ x: 32, y: 34, r: 30, color: '#ffd86b' }],
  draw(p) {
    // thatched roof
    for (let y = 0; y < 20; y++) {
      const half = Math.round(8 + y * 1.25);
      for (let x = 32 - half; x <= 32 + half; x++) {
        const c = (x + y * 2) % 5 === 0 ? '#b98a3e' : y % 4 === 0 ? '#d9ad58' : '#c99a4a';
        p.px(x, y + 2, c);
      }
    }
    p.hline(32 - 8, 2, 16, '#e8c47a');
    // stilts + deck
    p.rect(6, 22, 52, 3, '#b98352');
    p.hline(6, 22, 52, '#e0b07a');
    for (const x of [8, 28, 50]) p.rect(x, 25, 3, 30, '#8a5a3a');
    p.rect(8, 42, 48, 2, '#8a5a3a');
    // walls
    p.rect(12, 24, 40, 18, '#f6e7c8');
    for (let x = 14; x < 52; x += 6) p.vline(x, 24, 18, '#d9c39a');
    p.rect(27, 28, 10, 14, '#7a4c2e');
    p.rect(16, 28, 7, 7, '#3a2a44').rect(41, 28, 7, 7, '#ffd86b');
    // surfboard leaning
    p.rect(54, 22, 4, 22, '#3fb6a8');
    p.vline(55, 24, 18, '#fff8ee');
    p.outline(PAL.ink, 54);
  },
});

defineProp('beachFire', {
  w: 24,
  h: 22,
  frames: 4,
  interval: 0.14,
  solid: [{ x: 6, y: 14, w: 12, h: 7 }],
  lights: [{ x: 12, y: 12, r: 34, color: '#ff9d3c', flicker: 1 }],
  draw(p, f) {
    // logs
    p.rect(5, 16, 14, 3, '#5c3824');
    p.hline(5, 16, 14, '#8a5a3a');
    p.rect(8, 18, 8, 2, '#3a241c');
    // flames
    const h = 6 + (f % 2) * 2;
    for (let y = 0; y < h; y++) {
      const half = Math.max(1, Math.round((h - y) * 0.45));
      const c = y < 2 ? '#fff3c9' : y < 4 ? '#ffd86b' : y < 6 ? '#ff9d3c' : '#e0354f';
      p.hline(12 - half, 16 - y, half * 2, c);
    }
    p.px(11 + (f % 3), 6, '#ffd86b').px(13 - (f % 2), 4, '#ff9d3c');
    p.outline(PAL.ink, 20);
  },
});

// ---------------------------------------------------------------- Hatirjhil

defineProp('bridge', {
  w: 160,
  h: 56,
  frames: 4,
  interval: 0.5,
  solid: [
    { x: 0, y: 34, w: 160, h: 4 },
    { x: 0, y: 46, w: 160, h: 6 },
  ],
  lights: [
    { x: 24, y: 30, r: 26, color: '#ffd86b' },
    { x: 80, y: 22, r: 30, color: '#ff9fc0' },
    { x: 136, y: 30, r: 26, color: '#8fe3ff' },
  ],
  draw(p, f) {
    // deck arch
    for (let x = 0; x < 160; x++) {
      const t = x / 159;
      const y = Math.round(36 - Math.sin(t * Math.PI) * 12);
      p.vline(x, y, 12, '#4a4f7a');
      if (x % 6 === 0) p.vline(x, y, 12, '#353a62');
      p.px(x, y, '#8f96c9');
    }
    // railing
    for (let x = 0; x < 160; x++) {
      const t = x / 159;
      const y = Math.round(26 - Math.sin(t * Math.PI) * 12);
      if (x % 4 === 0) p.vline(x, y, 10, '#c9d2f0');
      p.px(x, y, '#e9eefc');
    }
    // lamp posts + fairy lights
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const x = Math.round(6 + t * 148);
      const y = Math.round(24 - Math.sin(t * Math.PI) * 12);
      p.vline(x, y - 8, 10, '#3a3f66');
      const c = BULBS[i % BULBS.length];
      p.rect(x - 1, y - 11, 3, 3, c);
      if ((i + f) % 2 === 0) p.px(x, y - 10, '#fffbe0');
      if (i < 8) {
        const nx = Math.round(6 + ((i + 1) / 8) * 148);
        const ny = Math.round(24 - Math.sin(((i + 1) / 8) * Math.PI) * 12);
        lightString(p, x, y - 8, nx, ny - 8, 3, f + i);
      }
    }
    // water reflections below
    for (let i = 0; i < 40; i++) {
      const x = (i * 37) % 160;
      const y = 50 + ((i * 13) % 5);
      if ((i + f) % 3 !== 0) p.px(x, y, i % 2 ? '#ffcf6b' : '#ff9fc0');
    }
    p.outline(PAL.ink, 51);
  },
});

defineProp('boatDhaka', {
  w: 40,
  h: 22,
  frames: 4,
  interval: 0.5,
  draw(p, f) {
    const bob = f % 2;
    for (let y = 0; y < 6; y++) {
      const inset = y;
      p.hline(2 + inset, 10 + y + bob, 36 - inset * 2, y === 0 ? '#e0b07a' : '#7a4c2e');
    }
    p.rect(14, 4 + bob, 12, 7, '#2f6b46');
    p.rect(16, 6 + bob, 3, 3, '#ffd86b').rect(21, 6 + bob, 3, 3, '#ffd86b');
    p.rect(13, 2 + bob, 14, 2, '#b3203a');
    p.outline(PAL.ink, 16 + bob);
  },
});

defineProp('railing', {
  w: 32,
  h: 18,
  solid: [{ x: 0, y: 4, w: 32, h: 12 }],
  draw(p) {
    p.rect(0, 2, 32, 2, '#e9eefc');
    p.rect(0, 14, 32, 2, '#8f96c9');
    for (let x = 2; x < 32; x += 6) p.rect(x, 4, 2, 10, '#c9d2f0');
    p.outline(PAL.ink, 16);
  },
});

// ---------------------------------------------------------------- Dhaka

defineProp('chaStall', {
  w: 56,
  h: 52,
  frames: 3,
  interval: 0.5,
  solid: [{ x: 1, y: 36, w: 54, h: 15 }],
  lights: [{ x: 28, y: 30, r: 36, color: '#ffb62e' }],
  draw(p, f) {
    stall(p, { w: 56, h: 52, awning: ['#b3203a', '#fff8ee'], sign: 'CHA', signColor: '#b3203a', goods: 'cha', frame: f });
    // kettle on a stove
    p.rect(40, 30, 6, 4, '#9a93a6');
    p.px(42, 28, '#5a5468').px(43, 27, '#5a5468');
    p.px(46, 29, '#5a5468');
    const s = (f + 1) % 3;
    p.px(42 + (s === 0 ? 0 : s === 1 ? 1 : 1), 25, '#ffffff');
    p.px(42 + (s === 0 ? 1 : s === 1 ? 0 : 0), 23, 'rgba(255,255,255,0.6)');
    bulbRow(p, 6, 22, 8, 6, f);
    p.outline(PAL.ink, 51);
  },
});

defineProp('lampPost', {
  w: 12,
  h: 56,
  frames: 2,
  interval: 0.8,
  solid: [{ x: 4, y: 44, w: 4, h: 11 }],
  lights: [{ x: 6, y: 8, r: 40, color: '#ffcf6b', flicker: 0.3 }],
  draw(p, f) {
    p.rect(5, 10, 2, 45, '#3a3f66');
    p.rect(3, 53, 6, 2, '#2a2f4f');
    p.rect(4, 10, 4, 2, '#2a2f4f');
    p.rect(2, 3, 8, 7, '#ffe9a8');
    p.rect(1, 2, 10, 2, '#2a2f4f');
    p.rect(3, 4, 6, 5, f === 0 ? '#fffbe0' : '#ffe9a8');
    p.outline(PAL.ink, 54);
  },
});

defineProp('brickWall', {
  w: 64,
  h: 24,
  solid: [{ x: 0, y: 8, w: 64, h: 15 }],
  draw(p) {
    p.rect(0, 2, 64, 20, '#d9c3a4');
    for (let row = 0; row < 5; row++) {
      const y = 3 + row * 4;
      for (let x = (row % 2) * 4 - 8; x < 64; x += 8) {
        const c = (row + x / 8) % 3 === 0 ? PAL.brickLight : (row + x / 8) % 2 === 0 ? PAL.brick : PAL.brickDark;
        p.rect(Math.max(0, x), y, 7, 3, c);
      }
    }
    p.rect(0, 0, 64, 3, '#e8dcc6');
    p.hline(0, 3, 64, '#a8967a');
    p.outline(PAL.ink, 21);
  },
});

defineProp('flowerBed', {
  w: 40,
  h: 16,
  solid: [{ x: 2, y: 8, w: 36, h: 7 }],
  draw(p) {
    p.rect(2, 9, 36, 6, '#8a5a3a');
    p.hline(2, 9, 36, '#b98352');
    canopy(p, 20, 7, 17, 5, ['#7cc764', '#3f8a45', '#2a5f38'], 8);
    const r = rng(5);
    for (let i = 0; i < 16; i++) {
      const x = 5 + Math.round(r() * 30);
      const y = 3 + Math.round(r() * 6);
      p.px(x, y, i % 3 === 0 ? '#f25f7a' : i % 3 === 1 ? '#ffd86b' : '#fff8ee');
    }
    p.outline(PAL.ink, 15);
  },
});

defineProp('campus', {
  w: 160,
  h: 76,
  solid: [{ x: 0, y: 40, w: 160, h: 34 }],
  lights: [
    { x: 34, y: 46, r: 30, color: '#ffd86b' },
    { x: 80, y: 50, r: 34, color: '#ffcf6b' },
    { x: 126, y: 46, r: 30, color: '#ffd86b' },
  ],
  draw(p) {
    // glass block
    p.rect(4, 14, 152, 60, '#dfe9f5');
    p.rect(4, 14, 152, 3, '#b3203a');
    p.rect(4, 17, 152, 2, '#8a1c38');
    for (let y = 22; y < 62; y += 8) {
      for (let x = 8; x < 152; x += 12) {
        const lit = (x * 7 + y * 3) % 5 === 0;
        p.rect(x, y, 9, 6, lit ? '#ffd86b' : '#6fa8dc');
        p.hline(x, y, 9, lit ? '#ffe9a8' : '#9cc6ea');
      }
    }
    p.rect(4, 64, 152, 10, '#c9d2e0');
    p.hline(4, 64, 152, '#e9eefc');
    p.rect(68, 54, 24, 20, '#7a4c2e');
    p.rect(70, 56, 9, 18, '#8a5a3a').rect(81, 56, 9, 18, '#8a5a3a');
    const txt = 'UAP';
    const tw = textWidth(txt);
    const sx = Math.round(80 - tw / 2) - 3;
    p.rect(sx, 4, tw + 6, 9, '#fffaf0');
    drawText(p, sx + 3, 6, txt, '#b3203a');
    p.outline(PAL.ink, 73);
  },
});

defineProp('cafeTable', {
  w: 32,
  h: 24,
  solid: [{ x: 4, y: 10, w: 24, h: 12 }],
  draw(p) {
    p.rect(3, 6, 26, 3, '#c98a4a');
    p.hline(3, 6, 26, '#e0b07a');
    p.rect(15, 9, 2, 12, '#8a5a3a');
    p.rect(10, 20, 12, 2, '#5c3824');
    // two cups of cha + a sketchbook
    p.rect(7, 3, 3, 3, '#fff8ee').px(8, 2, '#c98a4a');
    p.rect(21, 3, 3, 3, '#fff8ee').px(22, 2, '#c98a4a');
    p.px(8, 0, '#ffffff').px(22, 1, '#ffffff');
    p.rect(13, 4, 5, 2, '#f6e7c8');
    p.outline(PAL.ink, 21);
  },
});

// ---------------------------------------------------------------- misc

defineProp('treeBig', {
  w: 56,
  h: 68,
  solid: [{ x: 24, y: 52, w: 8, h: 15 }],
  draw(p) {
    trunk(p, 25, 36, 6, 31);
    canopy(p, 28, 24, 24, 21, ['#7cc764', '#3f8a45', '#2a5f38'], 23);
    p.outline(PAL.ink, 66);
  },
});

defineProp('gate', {
  w: 72,
  h: 60,
  solid: [
    { x: 6, y: 38, w: 10, h: 20 },
    { x: 56, y: 38, w: 10, h: 20 },
  ],
  draw(p) {
    for (const x of [7, 57]) {
      p.rect(x, 14, 8, 44, '#f6e7c8');
      p.rect(x, 12, 8, 3, '#b3203a');
      p.rect(x, 38, 8, 2, '#b3203a');
      p.rect(x - 1, 56, 10, 2, '#c9b08a');
    }
    for (let y = 6; y < 16; y++) {
      const inset = Math.round((16 - y) * 0.6);
      p.hline(inset, y, 72 - inset * 2, y % 3 === 0 ? '#b3203a' : '#8a1c38');
    }
    const txt = 'ZIA UDYAN';
    const tw = textWidth(txt);
    const sx = Math.round(36 - tw / 2) - 3;
    p.rect(sx, 18, tw + 6, 9, '#fffaf0');
    drawText(p, sx + 3, 20, txt, '#b3203a');
    garland(p, 16, 16, 56, 16, 5);
    p.outline(PAL.ink, 57);
  },
});

defineProp('rickshaw', {
  w: 44,
  h: 36,
  solid: [{ x: 4, y: 22, w: 36, h: 12 }],
  draw(p) {
    // hood
    for (let y = 2; y < 16; y++) {
      const half = Math.round(4 + (y - 2) * 0.9);
      for (let x = 22 - half; x <= 22 + half; x++) {
        p.px(x, y, Math.floor((x - (22 - half)) / 3) % 2 === 0 ? '#e0354f' : '#ffd86b');
      }
    }
    p.rect(20, 16, 2, 8, '#5c3824');
    // seat
    p.rect(14, 20, 18, 5, '#3fb6a8');
    p.hline(14, 20, 18, '#7fd9cd');
    p.rect(14, 25, 18, 2, '#5c3824');
    // wheels
    for (const cx of [9, 35]) {
      p.disc(cx, 28, 5, 5, '#5c3824');
      p.disc(cx, 28, 3, 3, '#f6e7c8');
      p.px(cx, 28, '#5c3824');
      p.px(cx - 4, 28, '#b98352').px(cx + 4, 28, '#b98352').px(cx, 24, '#b98352').px(cx, 32, '#b98352');
    }
    p.outline(PAL.ink, 33);
  },
});

// ---------------------------------------------------------------- chapter helpers

/** Wooden beach signpost. */
defineProp('signPost', {
  w: 40,
  h: 30,
  solid: [{ x: 17, y: 18, w: 6, h: 11 }],
  draw(p) {
    p.rect(18, 10, 4, 19, PAL.woodDark);
    p.rect(2, 2, 36, 12, '#c98a4a');
    p.hline(2, 2, 36, '#e8b878').hline(2, 13, 36, '#8a5a3a');
    p.vline(2, 3, 10, '#e8b878').vline(37, 3, 10, '#8a5a3a');
    p.outline(PAL.ink, 28);
  },
});

/** A bench that faces the sea. */
defineProp('beachBench', {
  w: 34,
  h: 22,
  solid: [{ x: 1, y: 10, w: 32, h: 11 }],
  draw(p) {
    p.rect(2, 1, 30, 3, '#c98a4a');
    p.rect(2, 5, 30, 2, '#a06c46');
    p.hline(2, 1, 30, '#e8b878');
    p.rect(1, 10, 32, 3, '#d9a66b');
    p.hline(1, 10, 32, '#f0c890');
    p.rect(3, 13, 2, 8, PAL.woodDark).rect(29, 13, 2, 8, PAL.woodDark);
    p.outline(PAL.ink, 20);
  },
});

/** Zone signpost for the Dhaka map (text is drawn by the scene). */
defineProp('zoneSign', {
  w: 12,
  h: 26,
  solid: [{ x: 3, y: 16, w: 6, h: 9 }],
  draw(p) {
    p.rect(5, 6, 2, 19, PAL.woodDark);
    p.rect(2, 2, 8, 6, '#e8dcc6');
    p.hline(2, 2, 8, '#fff8ee').hline(2, 7, 8, '#a8967a');
    p.outline(PAL.ink, 24);
  },
});

/** A shimmering archway that leads to the next chapter. */
defineProp('portal', {
  w: 40,
  h: 48,
  frames: 6,
  interval: 0.14,
  solid: [
    { x: 2, y: 26, w: 8, h: 20 },
    { x: 30, y: 26, w: 8, h: 20 },
  ],
  lights: [{ x: 20, y: 26, r: 46, color: '#ffcf6b', flicker: 0.4 }],
  draw(p, f) {
    for (const x of [3, 31]) {
      p.rect(x, 20, 6, 26, '#f6e7c8');
      p.vline(x + 5, 20, 26, '#d9c39a');
      p.rect(x - 1, 20, 8, 3, '#b3203a');
      p.rect(x - 1, 43, 8, 3, '#b3203a');
    }
    for (let y = 4; y < 20; y++) {
      const half = Math.round(4 + (y - 4) * 0.9);
      p.hline(20 - half, y, half * 2, y % 3 === 0 ? '#c73a1a' : '#b3203a');
    }
    p.hline(16, 4, 8, '#ffcf4a');
    garland(p, 9, 20, 31, 20, 5);
    // the glow inside
    for (let y = 22; y < 46; y++) {
      for (let x = 10; x < 30; x++) {
        const d = Math.hypot((x - 20) / 10, (y - 34) / 12);
        if (d > 1) continue;
        const tw = (x * 3 + y * 5 + f * 2) % 7;
        if (tw < 4 - d * 3) p.px(x, y, d < 0.45 ? '#fff8ee' : d < 0.75 ? '#ffe9a8' : '#ffcf6b');
      }
    }
    p.outline(PAL.ink, 45);
  },
});

defineProp('sandcastle', {
  w: 26,
  h: 20,
  solid: [{ x: 3, y: 10, w: 20, h: 9 }],
  draw(p) {
    p.rect(3, 10, 20, 9, '#e2b873');
    p.rect(3, 10, 20, 2, '#f6dc9e');
    // towers
    for (const x of [3, 11, 19]) {
      p.rect(x, 5, 5, 6, '#e2b873');
      p.px(x, 5, '#f6dc9e').px(x + 2, 5, '#f6dc9e').px(x + 4, 5, '#f6dc9e');
      p.hline(x, 4, 5, '#d9a85f');
    }
    // door + flag
    p.rect(12, 14, 3, 5, '#b8925a');
    p.vline(13, 0, 4, '#5c3824');
    p.rect(14, 0, 4, 3, '#e0354f');
    // shell decorations
    p.px(6, 13, '#fff8ee').px(20, 14, '#f7a8c0').px(17, 12, '#fff8ee');
    p.outline(PAL.ink, 18);
  },
});

defineProp('beachTowel', {
  w: 30,
  h: 18,
  draw(p) {
    p.rect(2, 4, 26, 12, '#fff8ee');
    for (let x = 4; x < 26; x += 4) p.vline(x, 4, 12, '#3fb6a8');
    p.hline(2, 4, 26, '#e9e2d6').hline(2, 15, 26, '#e9e2d6');
    // beach ball
    p.disc(22, 8, 4, 4, '#ff5f7a');
    p.rect(20, 5, 2, 7, '#ffd86b');
    p.rect(23, 5, 2, 7, '#8fe3ff');
    p.px(21, 6, '#ffffff');
    p.outline(PAL.ink, 16);
  },
});

defineProp('starfish', {
  w: 11,
  h: 9,
  draw(p) {
    p.art(0, 0, ['....o....', '....o....', '.o..o..o.', '..ooooo..', '...ooo...', '..oo.oo..', '.oo...oo.'], { o: '#ff8a5c' });
    p.px(5, 3, '#ffd0b0').px(3, 4, '#ffd0b0').px(7, 4, '#ffd0b0');
  },
});

defineProp('driftwood', {
  w: 24,
  h: 10,
  solid: [{ x: 2, y: 4, w: 20, h: 5 }],
  draw(p) {
    p.rect(2, 4, 20, 4, '#b8a892');
    p.hline(2, 4, 20, '#d9cdb8');
    p.hline(3, 7, 18, '#8f8371');
    p.vline(8, 4, 4, '#8f8371').vline(15, 4, 4, '#8f8371');
    p.rect(21, 2, 2, 3, '#b8a892');
    p.outline(PAL.ink, 8);
  },
});

defineProp('treeMist', {
  w: 44,
  h: 56,
  solid: [{ x: 18, y: 42, w: 8, h: 13 }],
  draw(p) {
    trunk(p, 19, 30, 6, 25);
    canopy(p, 22, 19, 19, 17, ['#9cc6a8', '#5f8f78', '#3f6b5c'], 19);
    p.outline(PAL.ink, 54);
  },
});

defineProp('mistBank', {
  w: 64,
  h: 20,
  frames: 4,
  interval: 0.7,
  overlay: true,
  draw(p, f) {
    // low drifting fog, drawn with soft dithering so it stays pixel-art
    for (let y = 0; y < 20; y++) {
      for (let x = 0; x < 64; x++) {
        const d = Math.hypot((x - 32) / 32, (y - 10) / 10);
        if (d > 1) continue;
        const wob = Math.sin((x + f * 6) * 0.2) * 0.15 + Math.sin(y * 0.6 + f) * 0.1;
        if (d + wob < 0.75 && (x + y + f) % 2 === 0) p.px(x, y, 'rgba(235, 242, 240, 0.55)');
        else if (d + wob < 0.5) p.px(x, y, 'rgba(245, 250, 248, 0.7)');
      }
    }
  },
});

defineProp('cycle', {
  w: 26,
  h: 20,
  solid: [{ x: 3, y: 10, w: 20, h: 9 }],
  draw(p) {
    for (const cx of [6, 20]) {
      p.disc(cx, 14, 4, 4, '#3a2f3f');
      p.disc(cx, 14, 2, 2, '#f6e7c8');
    }
    for (let i = 0; i <= 8; i++) p.px(6 + i, 14 - Math.round(Math.sin((i / 8) * Math.PI) * 6), '#e0354f');
    for (let i = 0; i <= 8; i++) p.px(12 + i, 8 + Math.round(Math.sin((i / 8) * Math.PI) * 5), '#e0354f');
    p.vline(12, 8, 6, '#e0354f').vline(20, 9, 5, '#e0354f');
    p.rect(10, 6, 4, 2, '#3a2f3f');
    p.rect(19, 7, 4, 1, '#3a2f3f');
    p.outline(PAL.ink, 17);
  },
});

defineProp('fountain', {
  w: 48,
  h: 44,
  frames: 4,
  interval: 0.18,
  solid: [{ x: 4, y: 24, w: 40, h: 18 }],
  lights: [{ x: 24, y: 26, r: 34, color: '#8fe3ff', flicker: 0.2 }],
  draw(p, f) {
    // basin
    for (let y = 0; y < 12; y++) {
      const inset = Math.round((12 - y) * 0.5);
      p.hline(4 + inset, 30 + y, 40 - inset * 2, y < 2 ? '#e9eefc' : y < 8 ? '#8f96c9' : '#5a6196');
    }
    p.hline(8, 31, 32, '#8fe3ff').hline(10, 32, 28, '#5fb6e0');
    for (let x = 9; x < 40; x += 5) p.px(x + (f % 3), 31, '#ffffff');
    // pillar
    p.rect(21, 14, 6, 18, '#c9d2f0');
    p.vline(26, 14, 18, '#8f96c9');
    p.rect(18, 20, 12, 3, '#e9eefc');
    p.rect(19, 12, 10, 3, '#e9eefc');
    // water arcs
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      const x = Math.round(24 - t * 13);
      const y = Math.round(11 - Math.sin(t * Math.PI) * 6 + t * 16);
      p.px(x, y, (i + f) % 2 === 0 ? '#ffffff' : '#8fe3ff');
      p.px(47 - x, y, (i + f) % 2 === 0 ? '#8fe3ff' : '#ffffff');
    }
    p.px(24, 9 - (f % 2), '#ffffff').px(23, 10, '#8fe3ff').px(25, 10, '#8fe3ff');
    p.outline(PAL.ink, 41);
  },
});

defineProp('duGate', {
  w: 96,
  h: 64,
  solid: [
    { x: 6, y: 38, w: 12, h: 24 },
    { x: 78, y: 38, w: 12, h: 24 },
  ],
  lights: [{ x: 48, y: 34, r: 40, color: '#ffd86b', flicker: 0.2 }],
  draw(p) {
    for (const x of [7, 79]) {
      p.rect(x, 16, 10, 46, '#c9463a');
      p.vline(x, 16, 46, '#e86a58').vline(x + 9, 16, 46, '#8a2f2b');
      for (let y = 20; y < 60; y += 6) p.hline(x + 1, y, 8, '#b0382f');
      p.rect(x - 1, 14, 12, 3, '#f6e7c8');
      p.rect(x - 1, 59, 12, 3, '#f6e7c8');
    }
    // arch
    for (let x = 17; x < 79; x++) {
      const t = (x - 17) / 62;
      const y = Math.round(30 - Math.sin(t * Math.PI) * 14);
      p.vline(x, y, 6, '#c9463a');
      p.px(x, y, '#e86a58');
      p.px(x, y + 6, '#8a2f2b');
    }
    const txt = 'TSC';
    const tw = textWidth(txt);
    const sx = Math.round(48 - tw / 2) - 3;
    p.rect(sx, 6, tw + 6, 9, '#fffaf0');
    drawText(p, sx + 3, 8, txt, '#b3203a');
    p.outline(PAL.ink, 61);
  },
});

defineProp('streetCart', {
  w: 40,
  h: 36,
  frames: 3,
  interval: 0.5,
  solid: [{ x: 3, y: 18, w: 34, h: 15 }],
  lights: [{ x: 20, y: 16, r: 28, color: '#ffb62e' }],
  draw(p, f) {
    p.rect(4, 4, 32, 3, '#e0354f');
    for (let x = 6; x < 34; x += 4) p.px(x, 7, '#fff8ee');
    p.rect(6, 8, 2, 12, PAL.woodDark).rect(32, 8, 2, 12, PAL.woodDark);
    p.rect(4, 18, 32, 10, '#b98352');
    p.hline(4, 18, 32, '#e0b07a');
    // sugarcane press + glasses
    p.rect(8, 12, 6, 6, '#9a93a6');
    p.vline(11, 9, 3, '#5a5468');
    p.rect(18, 14, 3, 4, '#c9f27c').rect(23, 14, 3, 4, '#c9f27c').rect(28, 14, 3, 4, '#ffd86b');
    p.px(19, 12 - (f % 2), '#ffffff').px(24, 11 + (f % 2), '#ffffff');
    for (const cx of [9, 31]) {
      p.disc(cx, 29, 4, 4, '#5c3824');
      p.disc(cx, 29, 2, 2, '#b98352');
    }
    p.outline(PAL.ink, 32);
  },
});

// The Hatirjhil pier: a deck you walk on (drawn flat) plus rails and lamps.
defineProp('pierDeck', {
  w: 56,
  h: 120,
  ground: true,
  draw(p) {
    for (let y = 16; y < 112; y += 4) {
      p.rect(12, y, 32, 3, y % 8 === 0 ? '#b98352' : '#a8733a');
      p.hline(12, y, 32, '#d9a66b');
    }
    // piles going down into the water
    for (const x of [10, 43]) {
      for (const y of [28, 56, 84, 108]) {
        p.rect(x, y, 3, 8, '#5c3824');
        p.px(x, y, '#8a5a3a');
      }
    }
  },
});

defineProp('pier', {
  w: 56,
  h: 120,
  frames: 4,
  interval: 0.5,
  solid: [
    { x: 8, y: 16, w: 4, h: 100 },
    { x: 44, y: 16, w: 4, h: 100 },
    { x: 8, y: 112, w: 40, h: 4 },
  ],
  lights: [
    { x: 28, y: 34, r: 30, color: '#ffd86b', flicker: 0.2 },
    { x: 28, y: 72, r: 30, color: '#ff9fc0', flicker: 0.2 },
    { x: 28, y: 104, r: 34, color: '#8fe3ff', flicker: 0.2 },
  ],
  draw(p, f) {
    // side rails
    for (const x of [8, 44]) {
      p.rect(x, 16, 4, 96, '#8f96c9');
      for (let y = 16; y < 112; y += 8) p.rect(x, y, 4, 5, '#c9d2f0');
      p.vline(x + 1, 16, 96, '#e9eefc');
    }
    // end rail
    for (let x = 8; x < 48; x += 6) p.rect(x, 112, 4, 4, '#c9d2f0');
    p.rect(8, 112, 40, 2, '#e9eefc');
    // lamp posts with fairy bulbs
    const posts = [[3, 26], [49, 26], [3, 62], [49, 62], [3, 96], [49, 96]] as const;
    posts.forEach(([x, y], i) => {
      p.rect(x + 1, y, 2, 14, '#3a3f66');
      const c = BULBS[i % BULBS.length];
      p.rect(x, y - 4, 4, 4, c);
      if ((i + f) % 2 === 0) {
        p.px(x + 1, y - 3, '#fffbe0').px(x + 2, y - 3, '#fffbe0');
      }
    });
    // light on the water past the end
    for (let i = 0; i < 16; i++) {
      const x = 10 + ((i * 7) % 36);
      if ((i + f) % 3 !== 0) p.px(x, 117 + (i % 3), i % 2 ? '#ffcf6b' : '#ff9fc0');
    }
    p.outline(PAL.ink, 115);
  },
});
