/** Lightweight particle system for hearts, notes, petals, fireflies, sparks. */
import { icon } from '../tiles';

export type ParticleKind =
  | 'heart'
  | 'heartSmall'
  | 'note'
  | 'notePink'
  | 'sparkle'
  | 'sparklePink'
  | 'star'
  | 'sweat'
  | 'petal'
  | 'petalGold'
  | 'petalRed'
  | 'smoke'
  | 'firefly'
  | 'gull'
  | 'spark'
  | 'dot'
  | 'dust';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  kind: ParticleKind;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  /** sinusoidal sway amplitude (px) */
  sway: number;
  phase: number;
  /** render above the night-lighting pass */
  glow: boolean;
  /** fade in/out instead of hard pop */
  soft: boolean;
}

const SPRITES: Partial<Record<ParticleKind, string>> = {
  heart: 'heart',
  heartSmall: 'heartSmall',
  note: 'note',
  notePink: 'notePink',
  sparkle: 'sparkle',
  sparklePink: 'sparklePink',
  star: 'star',
  sweat: 'sweat',
  petal: 'petal',
  petalGold: 'petalGold',
  petalRed: 'petalRed',
  smoke: 'smoke',
  gull: 'gull',
};

export class Particles {
  private list: Particle[] = [];

  get count(): number {
    return this.list.length;
  }

  spawn(p: Partial<Particle> & { x: number; y: number; kind: ParticleKind }): Particle {
    const full: Particle = {
      vx: 0,
      vy: 0,
      life: 1,
      max: 1,
      size: 1,
      color: '#ffffff',
      gravity: 0,
      drag: 0,
      sway: 0,
      phase: Math.random() * Math.PI * 2,
      glow: false,
      soft: false,
      ...p,
    };
    full.max = full.life;
    this.list.push(full);
    if (this.list.length > 900) this.list.splice(0, this.list.length - 900);
    return full;
  }

  /** Radial burst. */
  burst(x: number, y: number, n: number, kind: ParticleKind, speed: number, opts: Partial<Particle> = {}): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.4 + Math.random() * 0.6);
      this.spawn({
        x,
        y,
        kind,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.6 + Math.random() * 0.7,
        ...opts,
      });
    }
  }

  update(dt: number): void {
    const list = this.list;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) {
        list.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      if (p.drag > 0) {
        const k = Math.max(0, 1 - p.drag * dt);
        p.vx *= k;
        p.vy *= k;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * 3;
    }
  }

  draw(ctx: CanvasRenderingContext2D, glowPass: boolean, camX: number, camY: number): void {
    for (const p of this.list) {
      if (p.glow !== glowPass) continue;
      const t = p.life / p.max;
      const sx = p.sway ? Math.sin(p.phase) * p.sway : 0;
      const x = Math.round(p.x + sx - camX);
      const y = Math.round(p.y - camY);
      let alpha = 1;
      if (p.soft) alpha = Math.min(1, t * 3) * Math.min(1, (1 - t) * 6 + 0.2);
      else if (t < 0.25) alpha = t / 0.25;
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      const spr = SPRITES[p.kind];
      if (spr) {
        const c = icon(spr);
        const w = c.width * p.size;
        const h = c.height * p.size;
        ctx.drawImage(c, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
      } else if (p.kind === 'dust') {
        ctx.fillStyle = p.color;
        // a puff that spreads as it fades
        const r = 1 + (1 - t) * 2;
        ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), Math.round(r), Math.max(1, Math.round(r - 1)));
      } else if (p.kind === 'firefly') {
        // a soft halo: a faint square with a brighter centre
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha * 0.22;
        ctx.fillRect(Math.round(x - 2), Math.round(y - 2), 5, 5);
        ctx.globalAlpha = alpha * 0.4;
        ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 3, 3);
      } else {
        const s = Math.max(1, Math.round(p.size));
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  clear(): void {
    this.list.length = 0;
  }
}
