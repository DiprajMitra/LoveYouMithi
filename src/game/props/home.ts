/** Chapter 4 props — temple, mandap, and the cozy home. */
import { Pix, rng } from '../core/pix';
import { PAL } from '../core/palette';
import { defineProp } from './index';
import { BULBS, canopy, garland, lightString } from './common';

/** A lit brass diya. */
function diya(p: Pix, x: number, y: number, f: number): void {
  p.rect(x - 1, y, 3, 1, '#c98a2a');
  p.px(x, y + 1, '#8a5a1a');
  p.px(x, y - 1, '#ffd86b');
  p.px(x, y - 2, (f + x) % 2 === 0 ? '#ff8a2a' : '#ffb62e');
}

defineProp('temple', {
  w: 128,
  h: 104,
  frames: 4,
  interval: 0.3,
  solid: [{ x: 8, y: 58, w: 112, h: 44 }],
  lights: [
    { x: 64, y: 78, r: 44, color: '#ffb62e', flicker: 0.6 },
    { x: 28, y: 84, r: 26, color: '#ffd86b', flicker: 1 },
    { x: 100, y: 84, r: 26, color: '#ffd86b', flicker: 1 },
    { x: 64, y: 34, r: 30, color: '#ffe9a8' },
  ],
  draw(p, f) {
    // shikhara (tower)
    for (let y = 8; y < 58; y++) {
      const t = (y - 8) / 50;
      const half = Math.round(5 + t * 17);
      const c = y % 6 === 0 ? '#e8d5ac' : y % 6 === 1 ? '#d9c39a' : '#f6e7c8';
      p.hline(64 - half, y, half * 2, c);
      // ribs
      p.px(64 - half + 2, y, '#d9c39a');
      p.px(64 + half - 3, y, '#d9c39a');
      if (y % 12 === 6) p.hline(64 - half - 1, y, half * 2 + 2, '#b3203a');
    }
    // amalaka + kalash
    p.rect(54, 4, 20, 4, '#d9c39a');
    p.hline(53, 6, 22, '#b3203a');
    p.rect(60, 0, 8, 4, '#ffcf4a');
    p.px(63, -1, '#fff8ee').px(64, -1, '#fff8ee');
    // flag
    p.rect(74, 0, 1, 10, '#8a5a3a');
    p.rect(75, 1, 8, 5, '#e0354f');

    // mandapa (hall)
    p.rect(8, 58, 112, 44, '#f6e7c8');
    p.rect(8, 58, 112, 3, '#d9c39a');
    p.rect(6, 54, 116, 5, '#b3203a');
    p.hline(6, 54, 116, '#e0354f');
    for (let x = 10; x < 118; x += 8) p.px(x, 59, PAL.marigold);
    // pillars
    for (const x of [14, 34, 86, 106]) {
      p.rect(x, 62, 6, 38, '#fff3d6');
      p.vline(x + 5, 62, 38, '#d9c39a');
      p.rect(x - 1, 62, 8, 2, '#b3203a');
      p.rect(x - 1, 78, 8, 2, '#b3203a');
      p.rect(x - 1, 98, 8, 3, '#b3203a');
    }
    // doorway + glow
    p.rect(50, 66, 28, 36, '#7a1830');
    p.rect(53, 69, 22, 33, '#ffb62e');
    p.rect(56, 72, 16, 30, '#ffd86b');
    p.rect(60, 78, 8, 24, '#fff3c9');
    // arch over the door
    for (let x = 50; x < 78; x++) p.px(x, 65 + Math.round(Math.sin(((x - 50) / 28) * Math.PI) * -3), '#ffcf4a');
    // garlands
    garland(p, 20, 62, 48, 66, 5);
    garland(p, 80, 66, 108, 62, 5);
    garland(p, 12, 60, 116, 60, 6, true);
    // diyas on the steps
    p.rect(4, 100, 120, 3, '#e8dcc6');
    for (const x of [10, 24, 40, 88, 104, 118]) diya(p, x, 98, f);
    p.outline(PAL.ink, 102);
  },
});

defineProp('mandap', {
  w: 144,
  h: 84,
  frames: 4,
  interval: 0.4,
  solid: [
    { x: 10, y: 40, w: 8, h: 42 },
    { x: 126, y: 40, w: 8, h: 42 },
  ],
  lights: [
    { x: 72, y: 46, r: 60, color: '#ffb62e', flicker: 0.4 },
    { x: 30, y: 60, r: 28, color: '#ffd86b', flicker: 1 },
    { x: 114, y: 60, r: 28, color: '#ffd86b', flicker: 1 },
  ],
  draw(p, f) {
    // canopy
    for (let y = 0; y < 22; y++) {
      const inset = Math.round((22 - y) * 0.5);
      const c = y % 5 === 0 ? '#8a1c38' : y % 5 === 1 ? '#b3203a' : '#c73a5c';
      p.hline(inset, y, 144 - inset * 2, c);
    }
    p.hline(0, 22, 144, '#ffcf4a');
    for (let x = 2; x < 142; x += 4) p.px(x, 23, x % 8 === 2 ? PAL.marigold : '#ffd86b');
    // hanging garlands
    garland(p, 18, 24, 70, 28, 8);
    garland(p, 74, 28, 126, 24, 8);
    garland(p, 30, 26, 114, 26, 12, true);
    // fairy lights
    for (let i = 0; i < 24; i++) {
      const x = 6 + i * 6;
      const y = Math.round(27 + Math.sin((i / 23) * Math.PI * 3) * 3);
      const lit = (i + f) % 2 === 0;
      p.px(x, y, lit ? '#fffbe0' : BULBS[i % BULBS.length]);
    }
    // pillars
    for (const x of [11, 126]) {
      p.rect(x, 40, 8, 42, '#f6e7c8');
      p.vline(x + 6, 40, 42, '#d9c39a');
      p.rect(x - 1, 40, 10, 3, '#b3203a');
      p.rect(x - 1, 60, 10, 2, '#b3203a');
      p.rect(x - 1, 79, 10, 3, '#b3203a');
      garland(p, x, 44, x + 7, 50, 2);
    }
    // low stage + two cushions
    p.rect(22, 70, 100, 10, '#c98a4a');
    p.hline(22, 70, 100, '#e0b07a');
    p.rect(50, 66, 14, 4, '#b3203a');
    p.rect(80, 66, 14, 4, '#f6ecd4');
    // fire pot (homam)
    p.rect(66, 60, 12, 6, '#8a5a3a');
    p.hline(65, 60, 14, '#b98352');
    for (let y = 0; y < 7 + (f % 2) * 2; y++) {
      const half = Math.max(1, Math.round((7 + (f % 2) * 2 - y) * 0.4));
      p.hline(72 - half, 60 - y, half * 2, y < 2 ? '#fff3c9' : y < 4 ? '#ffd86b' : y < 6 ? '#ff9d3c' : '#e0354f');
    }
    // diyas on the stage edge
    for (const x of [26, 40, 104, 118]) diya(p, x, 68, f);
    p.outline(PAL.ink, 81);
  },
});

defineProp('flowerPot', {
  w: 14,
  h: 18,
  solid: [{ x: 3, y: 10, w: 8, h: 7 }],
  draw(p) {
    p.rect(3, 10, 8, 7, '#c9663a');
    p.hline(2, 10, 10, '#e88a5c');
    p.hline(3, 16, 8, '#8a3f22');
    canopy(p, 7, 6, 5, 4, ['#7cc764', '#3f8a45', '#2a5f38'], 3);
    p.px(5, 4, '#f25f7a').px(9, 5, '#ffd86b').px(7, 2, '#fff8ee');
    p.outline(PAL.ink, 16);
  },
});

defineProp('diyaRow', {
  w: 48,
  h: 8,
  frames: 4,
  interval: 0.2,
  lights: [
    { x: 8, y: 3, r: 13, color: '#ffb62e', flicker: 1 },
    { x: 24, y: 3, r: 16, color: '#ffcf6b', flicker: 1 },
    { x: 40, y: 3, r: 13, color: '#ffb62e', flicker: 1 },
  ],
  draw(p, f) {
    for (const x of [6, 16, 24, 32, 42]) diya(p, x, 6, f);
  },
});

// ---------------------------------------------------------------- home

defineProp('bed', {
  w: 72,
  h: 52,
  solid: [{ x: 2, y: 16, w: 68, h: 34 }],
  draw(p) {
    // frame + headboard
    p.rect(2, 2, 68, 14, '#b98352');
    p.hline(2, 2, 68, '#e0b07a');
    p.rect(4, 4, 64, 10, '#a06c46');
    for (const x of [12, 36, 60]) p.rect(x, 5, 3, 8, '#8a5a3a');
    p.rect(2, 14, 68, 36, '#8a5a3a');
    // pillows
    p.rect(8, 16, 20, 10, '#fbd3de');
    p.rect(9, 17, 18, 8, '#ffe6ee');
    p.rect(44, 16, 20, 10, '#cfe0f5');
    p.rect(45, 17, 18, 8, '#e6f0fb');
    // the shared blanket
    p.rect(2, 24, 68, 26, '#7a9fd6');
    p.rect(2, 24, 68, 3, '#9bb8e6');
    for (let y = 30; y < 50; y += 6) {
      for (let x = 6 + ((y / 6) % 2) * 6; x < 68; x += 12) {
        p.rect(x, y, 2, 2, '#f7a8c0');
        p.px(x + 1, y + 1, '#ffd0e0');
      }
    }
    p.rect(2, 46, 68, 4, '#5f83bd');
    p.outline(PAL.ink, 50);
  },
});

defineProp('cake', {
  w: 32,
  h: 36,
  frames: 6,
  interval: 0.14,
  solid: [{ x: 2, y: 26, w: 28, h: 9 }],
  lights: [{ x: 16, y: 14, r: 30, color: '#ffcf6b', flicker: 1 }],
  draw(p, f) {
    // stand
    p.rect(2, 27, 28, 3, '#f6e7c8');
    p.hline(2, 27, 28, '#fffaf0');
    p.rect(13, 30, 6, 3, '#d9c39a');
    p.rect(8, 33, 16, 2, '#c9b08a');
    // bottom tier
    p.rect(5, 18, 22, 9, '#fff8ee');
    p.rect(5, 18, 22, 2, '#fbd3de');
    for (let x = 6; x < 26; x += 4) p.rect(x, 20, 2, 2, '#f7a8c0');
    p.rect(5, 25, 22, 2, '#f2c9a0');
    // top tier
    p.rect(9, 11, 14, 7, '#fff8ee');
    p.rect(9, 11, 14, 2, '#f7a8c0');
    p.rect(9, 16, 14, 2, '#f2c9a0');
    // candles
    for (const x of [11, 16, 21]) {
      p.rect(x, 6, 1, 5, '#ffd86b');
      const fl = (f + x) % 3;
      p.px(x, 5, '#fff3c9');
      p.px(x, 4, fl === 0 ? '#ff8a2a' : '#ffd86b');
      if (fl === 1) p.px(x, 3, '#ff8a2a');
    }
    p.outline(PAL.ink, 34);
  },
});

defineProp('cakeBlown', {
  w: 32,
  h: 36,
  frames: 4,
  interval: 0.22,
  solid: [{ x: 2, y: 26, w: 28, h: 9 }],
  draw(p, f) {
    p.rect(2, 27, 28, 3, '#f6e7c8');
    p.hline(2, 27, 28, '#fffaf0');
    p.rect(13, 30, 6, 3, '#d9c39a');
    p.rect(8, 33, 16, 2, '#c9b08a');
    p.rect(5, 18, 22, 9, '#fff8ee');
    p.rect(5, 18, 22, 2, '#fbd3de');
    for (let x = 6; x < 26; x += 4) p.rect(x, 20, 2, 2, '#f7a8c0');
    p.rect(5, 25, 22, 2, '#f2c9a0');
    p.rect(9, 11, 14, 7, '#fff8ee');
    p.rect(9, 11, 14, 2, '#f7a8c0');
    p.rect(9, 16, 14, 2, '#f2c9a0');
    for (const x of [11, 16, 21]) {
      p.rect(x, 6, 1, 5, '#ffd86b');
      p.px(x, 5, '#5a5468');
      // wisps of smoke
      const y = 4 - f;
      p.px(x + (f % 2), y, 'rgba(255,255,255,0.8)');
      p.px(x + ((f + 1) % 2), y - 2, 'rgba(255,255,255,0.5)');
    }
    p.outline(PAL.ink, 34);
  },
});

defineProp('gift', {
  w: 18,
  h: 18,
  solid: [{ x: 2, y: 8, w: 14, h: 9 }],
  draw(p) {
    p.rect(2, 6, 14, 11, '#f25f7a');
    p.rect(1, 4, 16, 3, '#ff8fa3');
    p.rect(8, 4, 2, 13, '#ffd86b');
    p.rect(2, 9, 14, 2, '#ffd86b');
    p.rect(5, 1, 4, 3, '#ffd86b').rect(9, 1, 4, 3, '#ffd86b');
    p.px(6, 2, '#f25f7a').px(10, 2, '#f25f7a');
    p.outline(PAL.ink, 16);
  },
});

defineProp('balloons', {
  w: 40,
  h: 58,
  frames: 3,
  interval: 0.6,
  solid: [{ x: 16, y: 44, w: 8, h: 12 }],
  draw(p, f) {
    const cols = ['#ff5f7a', '#ffd86b', '#8fe3ff', '#b9f27c', '#c79bff'];
    for (let i = 0; i < 5; i++) {
      const bx = 7 + i * 6 + (i % 2) * 2;
      const by = 5 + (i % 3) * 6 + (f === i % 3 ? 1 : 0);
      p.disc(bx, by, 4, 5, cols[i]);
      p.px(bx - 1, by - 2, '#ffffff');
      p.vline(bx, by + 5, 30 - by, '#c9c2d4');
    }
    p.rect(16, 42, 8, 14, '#c98a4a');
    p.hline(16, 42, 8, '#e0b07a');
    p.rect(18, 45, 4, 5, '#f25f7a');
    p.outline(PAL.ink, 55);
  },
});

defineProp('fairyLights', {
  w: 96,
  h: 20,
  frames: 4,
  interval: 0.5,
  overlay: true,
  lights: [
    { x: 24, y: 10, r: 22, color: '#ffd86b' },
    { x: 48, y: 12, r: 22, color: '#ff9fc0' },
    { x: 72, y: 10, r: 22, color: '#8fe3ff' },
  ],
  draw(p, f) {
    lightString(p, 0, 2, 95, 2, 7, f, ['#ffd86b', '#ff9fc0', '#8fe3ff', '#fff8ee'], 4);
  },
});

defineProp('sofa', {
  w: 56,
  h: 30,
  solid: [{ x: 2, y: 8, w: 52, h: 20 }],
  draw(p) {
    p.rect(4, 2, 48, 14, '#c9663a');
    p.hline(4, 2, 48, '#e88a5c');
    p.rect(2, 10, 52, 16, '#e88a5c');
    p.rect(6, 14, 21, 9, '#f2a878').rect(29, 14, 21, 9, '#f2a878');
    p.rect(2, 24, 52, 3, '#a84f2c');
    p.rect(8, 12, 8, 7, '#fbd3de');
    p.outline(PAL.ink, 27);
  },
});

defineProp('plant', {
  w: 20,
  h: 30,
  solid: [{ x: 5, y: 20, w: 10, h: 9 }],
  draw(p) {
    p.rect(5, 20, 10, 9, '#f6e7c8');
    p.hline(4, 20, 12, '#fffaf0');
    p.hline(5, 27, 10, '#d9c39a');
    canopy(p, 10, 11, 8, 9, ['#7cc764', '#3f8a45', '#2a5f38'], 14);
    p.outline(PAL.ink, 28);
  },
});

defineProp('window', {
  w: 28,
  h: 30,
  overlay: true,
  draw(p) {
    p.rect(0, 0, 28, 30, '#fff8ee');
    p.rect(2, 2, 24, 26, '#1b2148');
    // moonlit sky + stars
    const r = rng(9);
    for (let i = 0; i < 9; i++) p.px(3 + ((r() * 22) | 0), 3 + ((r() * 18) | 0), '#fff8ee');
    p.disc(19, 8, 3, 3, '#fff3c9');
    p.disc(21, 7, 3, 3, '#1b2148');
    // curtains
    p.rect(2, 2, 5, 26, '#f7a8c0').rect(21, 2, 5, 26, '#f7a8c0');
    p.vline(4, 2, 26, '#f25f7a').vline(23, 2, 26, '#f25f7a');
    // frame bars
    p.rect(13, 2, 2, 26, '#fff8ee');
    p.rect(2, 14, 24, 2, '#fff8ee');
    p.outline(PAL.ink, 29);
  },
});

/** Study desk with a "2-2 Semester: DONE" checklist. */
defineProp('desk', {
  w: 56,
  h: 40,
  solid: [{ x: 2, y: 14, w: 52, h: 24 }],
  lights: [{ x: 10, y: 12, r: 26, color: '#ffcf6b', flicker: 0.2 }],
  draw(p) {
    // desk top
    p.rect(2, 16, 52, 6, '#c98a4a');
    p.hline(2, 16, 52, '#e8b878');
    p.rect(4, 22, 48, 16, '#b98352');
    p.hline(4, 22, 48, '#8a5a3a');
    p.rect(6, 25, 20, 10, '#a06c46').rect(30, 25, 20, 10, '#a06c46');
    p.px(15, 29, '#ffd86b').px(39, 29, '#ffd86b');
    // lamp
    p.rect(9, 12, 2, 4, '#3a2f3f');
    p.rect(6, 8, 8, 4, '#f25f7a');
    p.hline(6, 12, 8, '#ffe9a8');
    // laptop
    p.rect(20, 6, 18, 11, '#3a3f66');
    p.rect(21, 7, 16, 9, '#8fe3ff');
    p.hline(23, 9, 8, '#fff8ee').hline(23, 11, 11, '#fff8ee').hline(23, 13, 6, '#fff8ee');
    // the paper
    p.rect(41, 9, 10, 8, '#fff8ee');
    p.hline(42, 11, 6, '#9a93a6').hline(42, 13, 5, '#9a93a6');
    p.px(48, 14, '#3fbf6a').px(49, 13, '#3fbf6a').px(49, 14, '#3fbf6a').px(50, 12, '#3fbf6a');
    p.outline(PAL.ink, 37);
  },
});

/** Low table the cake sits on. */
defineProp('cakeTable', {
  w: 48,
  h: 26,
  solid: [{ x: 2, y: 8, w: 44, h: 16 }],
  draw(p) {
    p.rect(2, 8, 44, 4, '#f6e7c8');
    p.hline(2, 8, 44, '#fffaf0');
    p.rect(2, 12, 44, 2, '#f7a8c0');
    for (let x = 4; x < 44; x += 4) p.px(x, 13, '#fff8ee');
    p.rect(5, 14, 3, 10, '#c98a4a').rect(40, 14, 3, 10, '#c98a4a');
    p.hline(5, 23, 38, '#8a5a3a');
    p.outline(PAL.ink, 23);
  },
});
