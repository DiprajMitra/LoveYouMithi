/** Characters in the overworld: animation, movement, and the follower AI. */
import type { Dir } from './palette';
import type { CharId, SpriteSet } from './types';
import type { World } from './world';
import { getSprites } from '../sprites';
import { icon } from '../tiles';

export type EmoteKind = 'heart' | 'exclaim' | 'sweat' | 'note' | 'heartSmall' | 'phoneRing';

export class Entity {
  readonly id: CharId;
  x = 0;
  y = 0;
  dir: Dir = 'down';
  moving = false;
  visible = true;
  /** movement speed in px/s */
  speed = 84;
  /** walking animation speed multiplier */
  pace = 1;
  frame = 0;
  alpha = 1;
  /** tucked into bed: only the head is drawn */
  lying = false;
  /** added to y when sorting, so a tucked-in character draws over the bed */
  sortBias = 0;
  emote: { kind: EmoteKind; t: number; dur: number } | null = null;
  private animT = 0;
  private blinkT = 2 + Math.random() * 3;
  private sprites: SpriteSet;
  private outfit: string;

  constructor(id: CharId, outfit: string) {
    this.id = id;
    this.outfit = outfit;
    this.sprites = getSprites(id, outfit);
  }

  get outfitId(): string {
    return this.outfit;
  }

  setOutfit(outfit: string): void {
    this.outfit = outfit;
    this.sprites = getSprites(this.id, outfit);
  }

  setEmote(kind: EmoteKind, dur = 1.6): void {
    this.emote = { kind, t: 0, dur };
  }

  updateAnim(dt: number): void {
    if (this.emote) {
      this.emote.t += dt;
      if (this.emote.t >= this.emote.dur) this.emote = null;
    }
    if (this.moving) {
      this.animT += dt * this.pace;
      this.frame = 1 + (Math.floor(this.animT / 0.15) % 2);
    } else {
      this.animT = 0;
      this.blinkT -= dt;
      if (this.blinkT < 0) {
        this.frame = 3;
        if (this.blinkT < -0.12) {
          this.frame = 0;
          this.blinkT = 2 + Math.random() * 4;
        }
      } else {
        this.frame = 0;
      }
    }
  }

  /** Feet collision box. */
  box(x = this.x, y = this.y): { x: number; y: number; w: number; h: number } {
    const { hw, hh } = this.sprites;
    return { x: x - hw, y: y - hh, w: hw * 2, h: hh * 2 };
  }

  /** Move with axis-separated collision. Returns true if blocked on either axis. */
  move(dx: number, dy: number, world: World): boolean {
    let hit = false;
    if (dx !== 0) {
      const b = this.box(this.x + dx, this.y);
      if (world.collides(b)) {
        hit = true;
        // creep up to the obstacle
        const step = Math.sign(dx) * 0.5;
        let moved = 0;
        while (Math.abs(moved + step) <= Math.abs(dx) && !world.collides(this.box(this.x + moved + step, this.y))) {
          moved += step;
        }
        this.x += moved;
      } else {
        this.x += dx;
      }
    }
    if (dy !== 0) {
      const b = this.box(this.x, this.y + dy);
      if (world.collides(b)) {
        hit = true;
        const step = Math.sign(dy) * 0.5;
        let moved = 0;
        while (Math.abs(moved + step) <= Math.abs(dy) && !world.collides(this.box(this.x, this.y + moved + step))) {
          moved += step;
        }
        this.y += moved;
      } else {
        this.y += dy;
      }
    }
    this.x = Math.max(8, Math.min(world.width - 8, this.x));
    this.y = Math.max(12, Math.min(world.height - 2, this.y));
    return hit;
  }

  faceToward(tx: number, ty: number): void {
    const dx = tx - this.x;
    const dy = ty - this.y;
    if (Math.abs(dx) > Math.abs(dy)) this.dir = dx > 0 ? 'right' : 'left';
    else this.dir = dy > 0 ? 'down' : 'up';
  }

  draw(ctx: CanvasRenderingContext2D, camX: number, camY: number, time: number): void {
    if (!this.visible) return;
    const s = this.sprites;
    const img = s.frames[this.dir][this.frame];
    const px = Math.round(this.x + s.ox - camX);
    const py = Math.round(this.y + s.oy - camY);
    if (this.lying) {
      // only the head shows; the scene draws the blanket back over the rest
      ctx.drawImage(img, 0, 4, img.width, 15, px, py + 4, img.width, 15);
      if (this.emote) this.drawEmote(ctx, px + 12, py - 2, time);
      return;
    }
    // soft ground shadow
    ctx.globalAlpha = 0.22 * this.alpha;
    ctx.fillStyle = '#1a1026';
    ctx.fillRect(px + 7, py + 31, 10, 3);
    ctx.fillRect(px + 6, py + 32, 12, 1);
    ctx.globalAlpha = this.alpha;
    ctx.drawImage(img, px, py);
    ctx.globalAlpha = 1;
    if (this.emote) this.drawEmote(ctx, px + 12, py - 2, time);
  }

  private drawEmote(ctx: CanvasRenderingContext2D, cx: number, by: number, time: number): void {
    const e = this.emote!;
    const pop = Math.min(1, e.t / 0.15);
    const out = Math.min(1, (e.dur - e.t) / 0.2);
    const a = Math.max(0, Math.min(pop, out));
    const wob = e.kind === 'sweat' ? Math.sin(time * 18) * 1 : 0;
    const spr = icon(e.kind);
    const w = spr.width + 4;
    const h = spr.height + 5;
    const y = Math.round(by - h * a - 1);
    const x = Math.round(cx - w / 2 + wob);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#231a2e';
    ctx.fillRect(x + 1, y, w - 2, h);
    ctx.fillRect(x, y + 1, w, h - 2);
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillRect(x + 1, y + h, 2, 1);
    ctx.fillRect(x + 2, y + h + 1, 1, 1);
    ctx.drawImage(spr, x + 2, y + 2);
    ctx.globalAlpha = 1;
  }
}

/** Breadcrumb trail of where the leader has walked. */
export class Trail {
  private pts: Array<{ x: number; y: number; d: number }> = [];
  private total = 0;

  reset(x: number, y: number): void {
    this.pts = [{ x, y, d: 0 }];
    this.total = 0;
  }

  record(x: number, y: number): void {
    const last = this.pts[this.pts.length - 1];
    const d = Math.hypot(x - last.x, y - last.y);
    if (d < 1.5) return;
    this.total += d;
    this.pts.push({ x, y, d: this.total });
    if (this.pts.length > 400) this.pts.splice(0, 200);
  }

  /** Point that is `back` pixels of path length behind the leader. */
  target(back: number): { x: number; y: number } {
    const want = this.total - back;
    const pts = this.pts;
    if (pts.length === 1 || want <= pts[0].d) return pts[0];
    for (let i = pts.length - 1; i > 0; i--) {
      const a = pts[i - 1];
      const b = pts[i];
      if (b.d >= want && a.d <= want) {
        const t = (want - a.d) / Math.max(0.0001, b.d - a.d);
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
    }
    return pts[pts.length - 1];
  }
}

/**
 * Companion AI: glides along the leader's trail, `dist` pixels behind, easing
 * to a stop so they walk together instead of in lockstep.
 */
export class Follower {
  enabled = false;
  readonly entity: Entity;
  /** how far behind the leader (path length, px) */
  dist: number;
  private moving = false;

  constructor(entity: Entity, dist = 20) {
    this.entity = entity;
    this.dist = dist;
  }

  update(dt: number, leader: Entity, trail: Trail, world: World): void {
    const e = this.entity;
    if (!this.enabled) {
      e.moving = false;
      return;
    }
    const t = trail.target(this.dist);
    const dx = t.x - e.x;
    const dy = t.y - e.y;
    const d = Math.hypot(dx, dy);
    // hysteresis so he doesn't jitter when the leader stops
    if (!this.moving && d > 4) this.moving = true;
    else if (this.moving && d < 1.2) this.moving = false;
    if (!this.moving) {
      e.moving = false;
      return;
    }
    const max = leader.speed * 1.5;
    const speed = Math.min(max, Math.max(26, d * 5));
    const step = Math.min(d, speed * dt);
    if (d > 0.01) {
      e.move((dx / d) * step, (dy / d) * step, world);
      if (Math.abs(dx) > Math.abs(dy)) e.dir = dx > 0 ? 'right' : 'left';
      else e.dir = dy > 0 ? 'down' : 'up';
    }
    e.moving = true;
    e.pace = speed / 84;
  }
}
