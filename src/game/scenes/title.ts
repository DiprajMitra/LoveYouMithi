/** Title screen: pixel night sky, fireflies, Mithi & Dip side by side. */
import type { Scene, SceneContext } from '../core/game';
import { Particles } from '../core/particles';
import { Pix, rng } from '../core/pix';
import { PAL } from '../core/palette';
import { getFrame } from '../sprites';
import { audio } from '../audio';
import { ui } from '../core/ui';

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  tint: string;
}

export class TitleScene implements Scene {
  readonly id = 'title';
  readonly music = 'title' as const;
  private readonly particles = new Particles();
  private stars: Star[] = [];
  private sky: HTMLCanvasElement | null = null;
  private skyKey = '';
  private t = 0;
  private fireflyT = 0;
  private enterT = 0;
  private started = false;

  private readonly sc: SceneContext;

  constructor(sc: SceneContext) {
    this.sc = sc;
  }

  enter(): void {
    ui.reset({ screen: 'title' });
    this.enterT = 0;
    this.started = false;
    audio.playMusic('title');
  }

  tick(dt: number): void {
    this.t += dt;
    this.enterT += dt;
    this.particles.update(dt);
    this.fireflyT -= dt;
    if (this.fireflyT <= 0) {
      this.fireflyT = 0.16;
      const { viewW, viewH } = this.sc;
      this.particles.spawn({
        x: Math.random() * viewW,
        y: viewH * 0.45 + Math.random() * viewH * 0.5,
        kind: 'firefly',
        vx: (Math.random() - 0.5) * 12,
        vy: -2 - Math.random() * 6,
        life: 3 + Math.random() * 3,
        size: 1,
        color: Math.random() < 0.35 ? '#ffe07a' : '#f4ff9a',
        sway: 4 + Math.random() * 5,
        glow: true,
        soft: true,
      });
    }
  }

  update(_dt: number): void {
    if (this.started) return;
    if (this.sc.input.consume('action') && this.enterT > 0.6) {
      this.started = true;
      audio.unlock();
      audio.sfx('select');
      this.sc.goto('prologue');
    }
  }

  private buildSky(w: number, h: number): HTMLCanvasElement {
    const p = new Pix(w, h);
    // banded dusk gradient
    const bands = ['#0a0b1c', '#10112b', '#171a3d', '#20214e', '#2c2760', '#3d2f6e', '#553a78', '#6e4478', '#8c5074', '#b0626c'];
    for (let y = 0; y < h; y++) {
      const t = Math.pow(y / (h * 0.8), 1.35) * (bands.length - 1);
      const i = Math.min(bands.length - 1, Math.floor(t));
      const frac = t - i;
      // dithered blend between bands for a pixel-art look
      for (let x = 0; x < w; x++) {
        const d = ((x * 7 + y * 13) % 8) / 8;
        p.px(x, y, frac > d ? bands[Math.min(bands.length - 1, i + 1)] : bands[i]);
      }
    }
    // moon
    const mx = Math.round(w * 0.13);
    const my = Math.round(h * 0.2);
    p.disc(mx, my, 11, 11, '#fff3c9');
    p.disc(mx + 4, my - 3, 9, 9, bands[2]);
    p.px(mx - 5, my + 2, '#f1dc9c').px(mx - 2, my + 6, '#f1dc9c').px(mx - 7, my - 3, '#f1dc9c');
    // hills + treeline
    const r = rng(42);
    const base = Math.round(h * 0.78);
    for (let x = 0; x < w; x++) {
      const hill = Math.round(Math.sin(x * 0.021) * 5 + Math.sin(x * 0.057 + 1) * 2);
      p.vline(x, base + hill, h - base - hill, '#12152e');
    }
    for (let i = 0; i < w / 7; i++) {
      const x = Math.round(i * 7 + r() * 4);
      const th = 5 + Math.round(r() * 7);
      const hill = Math.round(Math.sin(x * 0.021) * 5 + Math.sin(x * 0.057 + 1) * 2);
      p.disc(x, base + hill - th, 4 + r() * 2, 3 + r() * 2, '#0f1a2c');
      p.rect(x - 1, base + hill - 3, 2, 4, '#0f1a2c');
    }
    // a few distant lit windows
    for (let i = 0; i < 5; i++) {
      const x = Math.round(r() * w);
      const hill = Math.round(Math.sin(x * 0.021) * 5 + Math.sin(x * 0.057 + 1) * 2);
      p.px(x, base + hill + 4 + Math.round(r() * 6), '#ffd86b');
    }
    // ground
    const gy = Math.round(h * 0.86);
    p.rect(0, gy, w, h - gy, '#16302e');
    for (let x = 0; x < w; x++) {
      const edge = Math.round(Math.sin(x * 0.09) * 1.2);
      p.px(x, gy + edge, '#244a3c');
      if ((x * 31) % 7 === 0) p.px(x, gy + 3 + ((x * 13) % 9), '#1f4236');
    }
    return p.canvas;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { viewW, viewH } = this.sc;
    const key = `${viewW}x${viewH}`;
    if (!this.sky || this.skyKey !== key) {
      this.sky = this.buildSky(viewW, viewH);
      this.skyKey = key;
      const r = rng(7);
      this.stars = Array.from({ length: Math.round((viewW * viewH) / 1400) }, () => ({
        x: Math.round(r() * viewW),
        y: Math.round(r() * viewH * 0.62),
        size: r() < 0.16 ? 2 : 1,
        phase: r() * 6.28,
        speed: 1 + r() * 2.5,
        tint: r() < 0.2 ? '#ffd0e0' : r() < 0.4 ? '#cfe6ff' : '#fff8ee',
      }));
    }
    ctx.drawImage(this.sky, 0, 0);

    // twinkling stars
    for (const s of this.stars) {
      const a = 0.45 + 0.55 * Math.sin(this.t * s.speed + s.phase);
      ctx.globalAlpha = Math.max(0.1, a);
      ctx.fillStyle = s.tint;
      ctx.fillRect(s.x, s.y, s.size, s.size);
      if (s.size === 2 && a > 0.85) {
        ctx.fillRect(s.x - 1, s.y, 4, 1);
        ctx.fillRect(s.x, s.y - 1, 1, 4);
      }
    }
    ctx.globalAlpha = 1;

    // shooting star every so often
    const shoot = (this.t % 9) / 1.2;
    if (shoot < 1) {
      const sx = Math.round(viewW * 0.15 + shoot * viewW * 0.5);
      const sy = Math.round(viewH * 0.08 + shoot * viewH * 0.22);
      ctx.globalAlpha = 1 - shoot;
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i < 3 ? '#fff8ee' : '#ffd0e0';
        ctx.fillRect(sx - i * 3, sy - i, 2 - (i > 5 ? 1 : 0), 1);
      }
      ctx.globalAlpha = 1;
    }

    // the two of them, side by side
    const gy = Math.round(viewH * 0.87);
    const cx = Math.round(viewW / 2);
    const bob = Math.sin(this.t * 2) > 0.6 ? 1 : 0;
    const m = getFrame('mithi', 'mela', 'down', 0);
    const d = getFrame('dip', 'mela', 'down', 0);
    const sx = 3;
    const sw = 24 * sx;
    const sh = 36 * sx;
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#070a16';
    ctx.fillRect(cx - sw + 8, gy - 3, sw - 16, 5);
    ctx.fillRect(cx + 8, gy - 3, sw - 16, 5);
    ctx.globalAlpha = 1;
    ctx.drawImage(m, cx - sw + 2, gy - sh + bob * sx, sw, sh);
    ctx.drawImage(d, cx - 2, gy - sh + (1 - bob) * sx, sw, sh);

    // little floating heart between them
    const hy = gy - sh - 8 + Math.round(Math.sin(this.t * 2.2) * 3);
    const pulse = Math.sin(this.t * 5) > 0 ? 1 : 0;
    ctx.fillStyle = PAL.heart;
    const hx = cx - 5;
    const rows = ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '.') ctx.fillRect(hx + i * (2 + pulse), hy + j * (2 + pulse), 2 + pulse, 2 + pulse);
      }
    });

    this.particles.draw(ctx, true, 0, 0);
  }
}
