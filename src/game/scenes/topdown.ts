/** Shared top-down RPG scene: world, player, companion, camera, lighting. */
import type { Scene, SceneContext } from '../core/game';
import type { CharId, PortraitExpr } from '../core/types';
import type { DialogueLine } from '../core/ui';
import { Camera } from '../core/camera';
import { Entity, Follower, Trail } from '../core/entity';
import { drawLighting, drawVignette, type Ambient } from '../core/lighting';
import { Particles } from '../core/particles';
import { World, type Drawable, type Light } from '../core/world';
import { ui } from '../core/ui';
import { audio } from '../audio';
import { photo } from '../../config';
import { icon } from '../tiles';

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  /** interaction radius in px */
  r: number;
  prompt: string;
  /** show a bobbing "!" marker above the spot */
  marker?: boolean;
  /** use a heart instead of the "!" (romantic beats) */
  heart?: boolean;
  enabled: boolean;
  onInteract: () => void;
}

export abstract class TopDown implements Scene {
  abstract readonly id: string;
  world!: World;
  player!: Entity;
  companion: Entity | null = null;
  follower: Follower | null = null;
  readonly trail = new Trail();
  readonly npcs: Entity[] = [];
  readonly particles = new Particles();
  readonly camera = new Camera();
  readonly hotspots: Hotspot[] = [];
  ambient: Ambient = { tint: null, bloom: 0 };
  vignette = 0.5;
  /** when false the player can't move (cutscenes) */
  controls = true;
  /** extra lights not attached to props */
  extraLights: Light[] = [];
  /** colour of the footstep puffs */
  protected dustColor = 'rgba(255, 244, 214, 0.55)';

  protected stepT = 0;
  protected fireflyT = 0;
  protected markerT = 0;
  /** timers for scripted beats */
  protected queue: Array<{ t: number; fn: () => void }> = [];
  private zone: string | null = null;
  private zoneT = 0;

  protected readonly sc: SceneContext;

  constructor(sc: SceneContext) {
    this.sc = sc;
  }

  enter(): void {
    this.camera.snap(this.player.x, this.player.y, this.sc.viewW, this.sc.viewH, this.world.width, this.world.height);
  }

  /** Add the companion and start the follow behaviour. */
  attachCompanion(ent: Entity, dist = 20): void {
    this.companion = ent;
    this.follower = new Follower(ent, dist);
    this.trail.reset(this.player.x, this.player.y);
  }

  setFollow(enabled: boolean): void {
    if (this.follower) this.follower.enabled = enabled;
  }

  // ---- scripting helpers

  /** Run `fn` after `sec` seconds of scene time. */
  protected after(sec: number, fn: () => void): void {
    this.queue.push({ t: sec, fn });
  }

  protected setHotspot(id: string, on: boolean): void {
    const h = this.hotspots.find((x) => x.id === id);
    if (h) h.enabled = on;
  }

  protected hotspot(id: string): Hotspot {
    const h = this.hotspots.find((x) => x.id === id);
    if (!h) throw new Error(`no hotspot ${id}`);
    return h;
  }

  /** Build a dialogue line for a character in a chapter outfit. */
  protected line(who: CharId, outfit: string, name: string, text: string, expr: PortraitExpr = 'smile'): DialogueLine {
    return { who, outfit, name, text, expr };
  }

  /** The chapter's short intro card. */
  protected intro(title: string, text: string, onDone: () => void, button = 'Begin'): void {
    this.sc.showCard({ title, text, button }, onDone);
  }

  /** Reveal a memory, then continue. */
  protected reveal(id: string, onDone: () => void): void {
    const p = photo(id);
    ui.unlock(p.id);
    audio.sfx('unlock');
    this.sc.showPhoto(p, onDone);
  }

  /** Flag a hotspot as the next objective. */
  protected goal(id: string, text: string): void {
    for (const h of this.hotspots) h.enabled = h.id === id;
    ui.set({ objective: text });
  }

  // ---- per-frame

  tick(dt: number): void {
    if (dt <= 0) return;
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const q = this.queue[i];
      q.t -= dt;
      if (q.t <= 0) {
        this.queue.splice(i, 1);
        q.fn();
      }
    }
    this.markerT += dt;
    this.zoneT -= dt;
    const z = this.world.zoneAt(this.player.x, this.player.y);
    if (z !== this.zone) {
      this.zone = z;
      this.zoneT = 2.2;
      ui.set({ toast: z });
    } else if (this.zoneT <= 0 && this.zoneT > -dt) {
      ui.set({ toast: null });
    }
    this.particles.update(dt);
    this.player.updateAnim(dt);
    this.companion?.updateAnim(dt);
    for (const n of this.npcs) n.updateAnim(dt);
    this.ambientTick(dt);
  }

  /** Override for ambient emitters (fireflies, petals...). */
  protected ambientTick(_dt: number): void {}

  update(dt: number): void {
    const { input } = this.sc;
    const p = this.player;
    const ax = this.controls ? input.axis() : { x: 0, y: 0 };
    if (ax.x !== 0 || ax.y !== 0) {
      p.dir = Math.abs(ax.x) > Math.abs(ax.y) ? (ax.x > 0 ? 'right' : 'left') : ax.y > 0 ? 'down' : 'up';
      const sp = p.speed * dt;
      p.move(ax.x * sp, ax.y * sp, this.world);
      p.moving = true;
      this.trail.record(p.x, p.y);
      this.stepT -= dt;
      if (this.stepT <= 0) {
        this.stepT = 0.3;
        audio.sfx('step');
        this.dust(p.x, p.y);
      }
    } else {
      p.moving = false;
      this.stepT = 0.05;
    }

    if (this.companion && this.follower) {
      const wasMoving = this.companion.moving;
      this.follower.update(dt, p, this.trail, this.world);
      if (this.companion.moving && !wasMoving) this.dust(this.companion.x, this.companion.y);
    }
    for (const n of this.npcs) n.updateAnim(0);

    // hotspots (only while the player is in control; cutscenes own the button)
    let best: Hotspot | null = null;
    let bestD = Infinity;
    for (const h of this.hotspots) {
      if (!h.enabled || !this.controls) continue;
      const d = Math.hypot(h.x - p.x, h.y - p.y);
      if (d < h.r && d < bestD) {
        best = h;
        bestD = d;
      }
    }
    ui.set({ prompt: best ? best.prompt : null });
    if (best && input.consume('action')) {
      best.onInteract();
      input.clear();
    }

    this.camera.follow(p.x, p.y, this.sc.viewW, this.sc.viewH, this.world.width, this.world.height, dt);
    this.camera.update();
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { viewW, viewH, time } = this.sc;
    const cx = this.camera.rx;
    const cy = this.camera.ry;
    this.backdrop(ctx, cx, cy);
    this.world.drawGround(ctx, cx, cy, viewW, viewH, time);
    this.groundOverlay(ctx, cx, cy);

    const extra: Drawable[] = [];
    const ents = [this.player, ...(this.companion ? [this.companion] : []), ...this.npcs];
    for (const e of ents) extra.push({ y: e.y + e.sortBias, draw: (c) => e.draw(c, cx, cy, time) });
    for (const d of this.extraDrawables(cx, cy)) extra.push(d);
    this.world.drawSorted(ctx, cx, cy, viewW, viewH, time, extra);

    this.particles.draw(ctx, false, cx, cy);
    const lights = this.lights();
    drawLighting(ctx, viewW, viewH, cx, cy, this.ambient, lights, time);
    this.particles.draw(ctx, true, cx, cy);
    if (this.vignette > 0) drawVignette(ctx, viewW, viewH, this.vignette);
    this.drawMarkers(ctx, cx, cy);
    this.overlay(ctx);
  }

  /** Drawn under the map, for scenes that extend their ground past the map edge. */
  protected backdrop(_ctx: CanvasRenderingContext2D, _cx: number, _cy: number): void {}

  /** Drawn flat on the ground, right after the tiles (waves, glows, pickups). */
  protected groundOverlay(_ctx: CanvasRenderingContext2D, _cx: number, _cy: number): void {}

  /** Things drawn between the sorted pass and the lighting pass. */
  protected extraDrawables(_cx: number, _cy: number): Drawable[] {
    return [];
  }

  /** Drawn on top of everything (lighting, vignette). */
  protected overlay(_ctx: CanvasRenderingContext2D): void {}

  protected lights(): Light[] {
    if (this.ambient.bloom <= 0 && !this.ambient.tint) return [];
    return [...this.world.lights(), ...this.extraLights];
  }

  private drawMarkers(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    if (ui.modal) return;
    for (const h0 of this.hotspots) {
      if (!h0.enabled || !h0.marker) continue;
      // a slow float with a little squash at the bottom of the bob
      const t = this.markerT * 2.6 + h0.x * 0.05;
      const lift = Math.round((Math.sin(t) * 0.5 + 0.5) * 4);
      const squash = Math.sin(t) < -0.8 ? 1 : 0;
      const spr = icon(h0.heart ? 'heart' : 'exclaim');
      const w = spr.width + 5;
      const h = spr.height + 6 - squash;
      const x = Math.round(h0.x - cx - w / 2);
      const y = Math.round(h0.y - cy - 34 - lift);
      // little shadow on the ground that shrinks as the bubble rises
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#1a1026';
      ctx.fillRect(x + 2, Math.round(h0.y - cy - 26), w - 4, 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#231a2e';
      ctx.fillRect(x + 1, y, w - 2, h);
      ctx.fillRect(x, y + 1, w, h - 2);
      ctx.fillStyle = '#fff8ee';
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
      // speech-bubble tail
      ctx.fillStyle = '#231a2e';
      ctx.fillRect(x + Math.floor(w / 2) - 1, y + h, 3, 1);
      ctx.fillRect(x + Math.floor(w / 2), y + h + 1, 1, 1);
      ctx.fillStyle = '#fff8ee';
      ctx.fillRect(x + Math.floor(w / 2) - 1, y + h - 1, 2, 1);
      ctx.drawImage(spr, x + 2, y + 2);
    }
  }

  // ---- ambient helpers

  /** Fireflies drifting around the camera view (or `bounds`), one every ~0.2s. */
  protected fireflies(dt: number, bounds?: { x: number; y: number; w: number; h: number }): void {
    this.fireflyT -= dt;
    if (this.fireflyT > 0) return;
    this.fireflyT = 0.2;
    const { viewW, viewH } = this.sc;
    const b = bounds ?? { x: this.camera.x, y: this.camera.y, w: viewW, h: viewH };
    const warm = Math.random() < 0.3;
    const x = b.x + Math.random() * b.w;
    const y = b.y + Math.random() * b.h;
    const life = 3 + Math.random() * 3;
    const vx = (Math.random() - 0.5) * 10;
    const vy = (Math.random() - 0.5) * 8 - 2;
    const sway = 4 + Math.random() * 5;
    const color = warm ? '#ffe07a' : '#f4ff9a';
    // the glow
    this.particles.spawn({ x, y, kind: 'firefly', vx, vy, life, size: 3, color, sway, glow: true, soft: true });
    // the bright body
    this.particles.spawn({ x, y, kind: 'dot', vx, vy, life, size: 1, color: '#fffbe0', sway, glow: true, soft: true });
  }

  /**
   * Twinkling highlights on a body of water. `rect` is the area in world px;
   * `warm` draws golden sparkles (lamps) instead of white ones (sun).
   */
  protected shimmer(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rect: { x: number; y: number; w: number; h: number },
    time: number,
    warm = false,
  ): void {
    const { viewW, viewH } = this.sc;
    const x0 = Math.max(rect.x, cx);
    const y0 = Math.max(rect.y, cy);
    const x1 = Math.min(rect.x + rect.w, cx + viewW);
    const y1 = Math.min(rect.y + rect.h, cy + viewH);
    if (x1 <= x0 || y1 <= y0) return;
    const cell = 9;
    for (let gy = Math.floor(y0 / cell); gy * cell < y1; gy++) {
      for (let gx = Math.floor(x0 / cell); gx * cell < x1; gx++) {
        // a fixed pseudo-random phase per cell, so the sparkles don't crawl
        const h = Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453;
        const phase = h - Math.floor(h);
        const t = (time * (0.45 + phase * 0.6) + phase * 9) % 2.2;
        if (t > 1) continue;
        const a = Math.sin(t * Math.PI);
        const wx = gx * cell + Math.round(phase * 6);
        const wy = gy * cell + Math.round(((phase * 53) % 1) * 6);
        const len = 2 + Math.round(a * 3);
        ctx.globalAlpha = a * (warm ? 0.9 : 0.8);
        ctx.fillStyle = warm ? (phase > 0.5 ? '#ffcf6b' : '#ff9fc0') : '#ffffff';
        ctx.fillRect(Math.round(wx - cx), Math.round(wy - cy), len, 1);
      }
    }
    ctx.globalAlpha = 1;
  }

  /** A couple of soft puffs kicked up from the ground at a footstep. */
  protected dust(x: number, y: number): void {
    for (let i = 0; i < 2; i++) {
      this.particles.spawn({
        x: x + (Math.random() - 0.5) * 6,
        y: y - 1,
        kind: 'dust',
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 6,
        life: 0.45 + Math.random() * 0.25,
        size: 1,
        color: this.dustColor,
        drag: 3,
        soft: true,
      });
    }
  }

  /** Burst of hearts above a point. */
  hearts(x: number, y: number, n = 6): void {
    for (let i = 0; i < n; i++) {
      this.particles.spawn({
        x: x + (Math.random() - 0.5) * 14,
        y: y - Math.random() * 6,
        kind: i % 3 === 0 ? 'heartSmall' : 'heart',
        vx: (Math.random() - 0.5) * 14,
        vy: -18 - Math.random() * 16,
        life: 1.1 + Math.random() * 0.7,
        sway: 2 + Math.random() * 3,
        glow: true,
        soft: true,
      });
    }
  }

  /** Musical notes drifting up (stage performance). */
  notes(x: number, y: number, spread = 30): void {
    this.particles.spawn({
      x: x + (Math.random() - 0.5) * spread,
      y,
      kind: Math.random() < 0.5 ? 'note' : 'notePink',
      vx: (Math.random() - 0.5) * 10,
      vy: -14 - Math.random() * 10,
      life: 1.6 + Math.random() * 0.8,
      sway: 3 + Math.random() * 3,
      glow: true,
      soft: true,
    });
  }

  /** A shower of rose and marigold petals drifting down over a w x h area. */
  protected petalShower(x: number, y: number, w: number, h: number, n: number): void {
    for (let i = 0; i < n; i++) {
      this.particles.spawn({
        x: x + Math.random() * w,
        y: y + Math.random() * h * 0.35,
        kind: i % 3 === 0 ? 'petalRed' : i % 3 === 1 ? 'petalGold' : 'petal',
        vx: (Math.random() - 0.5) * 10,
        vy: 14 + Math.random() * 16,
        life: 2.6 + Math.random() * 2,
        sway: 4 + Math.random() * 5,
        gravity: 4,
        glow: true,
        soft: true,
      });
    }
  }

  /** One firework burst: a ring of sparks that falls and fades. */
  protected firework(x: number, y: number, color: string, n = 26): void {
    audio.sfx('firework');
    const speed = 62 + Math.random() * 30;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.15;
      const v = speed * (0.7 + Math.random() * 0.3);
      // the spark, plus a dimmer one right behind it for a short trail
      for (const [k, life] of [[1, 1.4], [0.86, 0.9]] as const) {
        this.particles.spawn({
          x,
          y,
          kind: 'spark',
          vx: Math.cos(a) * v * k,
          vy: Math.sin(a) * v * k,
          life: life + Math.random() * 0.5,
          size: k === 1 ? 2 : 1,
          color,
          gravity: 30,
          drag: 1.2,
          glow: true,
          soft: true,
        });
      }
    }
    // a second, inner ring in white for the pop
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      this.particles.spawn({
        x,
        y,
        kind: 'spark',
        vx: Math.cos(a) * speed * 0.4,
        vy: Math.sin(a) * speed * 0.4,
        life: 0.7,
        size: 2,
        color: '#fffbe0',
        gravity: 20,
        drag: 1.5,
        glow: true,
        soft: true,
      });
    }
    // bright core
    for (let i = 0; i < 8; i++) {
      this.particles.spawn({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        kind: 'spark',
        vx: 0,
        vy: 0,
        life: 0.35,
        size: 3,
        color: '#fffbe0',
        glow: true,
        soft: true,
      });
    }
  }

  sparkles(x: number, y: number, n = 5, spread = 20): void {
    for (let i = 0; i < n; i++) {
      this.particles.spawn({
        x: x + (Math.random() - 0.5) * spread,
        y: y + (Math.random() - 0.5) * spread,
        kind: Math.random() < 0.5 ? 'sparkle' : 'sparklePink',
        vx: (Math.random() - 0.5) * 8,
        vy: -6 - Math.random() * 8,
        life: 0.7 + Math.random() * 0.6,
        glow: true,
        soft: true,
      });
    }
  }
}
