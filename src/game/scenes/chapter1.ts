/** Chapter 1 — Swarupkati Mela, 2020. */
import type { SceneContext } from '../core/game';
import { TopDown } from './topdown';
import { World, type Drawable } from '../core/world';
import { Entity } from '../core/entity';
import { ui, type DialogueLine } from '../core/ui';
import { audio } from '../audio';
import { CHAPTERS } from '../../config';
import { fuchkaPlate } from '../tiles';
import type { Rect } from '../core/types';
import '../props/all';

const MAP = [
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..pppppppp........................',
  '..pppppppp........................',
  '..pppppppp........................',
  '..pppppppp........................',
  '..pppppppp,,,,,,,,,,,,,,,,,,,,,,..',
  '..pppppppp,,,,,,,,,,,,,,,,,,,,,,..',
  '..pppppppp,,,,,,,,,,,,,,,,,,,,,,..',
  '..pppppppp,,,,,,,,,,,,,,,,,,,,,,..',
  '..........,,,,,,,,,,,,,,,,,,,,,,..',
  '..........,,,,,,,,,,,,,,,,,,,,,,..',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
];

type State = 'intro' | 'explore' | 'toFuchka' | 'eating' | 'talk' | 'toArch' | 'call' | 'end';

const M = 'mithi';
const D = 'dip';

/** 1px circle outline (midpoint algorithm). */
function pixelRing(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  let x = r;
  let y = 0;
  let err = 1 - r;
  while (x >= y) {
    ctx.fillRect(cx + x, cy + y, 1, 1);
    ctx.fillRect(cx + y, cy + x, 1, 1);
    ctx.fillRect(cx - y, cy + x, 1, 1);
    ctx.fillRect(cx - x, cy + y, 1, 1);
    ctx.fillRect(cx - x, cy - y, 1, 1);
    ctx.fillRect(cx - y, cy - x, 1, 1);
    ctx.fillRect(cx + y, cy - x, 1, 1);
    ctx.fillRect(cx + x, cy - y, 1, 1);
    y++;
    if (err < 0) err += 2 * y + 1;
    else {
      x--;
      err += 2 * (y - x) + 1;
    }
  }
}

export class Chapter1Scene extends TopDown {
  readonly id = 'ch1';
  readonly music = 'mela' as const;
  private state: State = 'intro';
  private dip!: Entity;
  private vendor!: Entity;
  private plateT = 0;
  private biteT = 0;
  private bites = 0;
  private ringT = 0;
  private night = 0;
  private nightTarget = 0;
  private noteT = 0;
  /** keeps the player from walking through Dip while he waits */
  private dipSolid: Rect | null = null;

  constructor(sc: SceneContext) {
    super(sc);
    this.world = new World(MAP, {
      '.': { tile: 'grass' },
      ',': { tile: 'dirt' },
      p: { tile: 'pave' },
    });
    const w = this.world;

    // --- scenery
    w.addProp('school', 272, 92);
    w.addProp('stage', 96, 156);
    for (const [x, y] of [[28, 74], [72, 62], [124, 76], [404, 66], [452, 80], [508, 64]] as const) w.addProp('tree', x, y);
    for (const [x, y] of [[22, 210], [24, 270], [22, 330], [522, 240], [520, 300]] as const) w.addProp('tree', x, y);
    for (const [x, y] of [[70, 348], [150, 350], [230, 348], [310, 350], [390, 348], [470, 350]] as const) w.addProp('tree', x, y);
    w.addProp('treePink', 500, 150);
    w.addProp('treePink', 60, 306);

    for (const x of [176, 240, 304, 368]) w.addProp('pole', x, 150);
    for (const x of [208, 272, 336]) w.addProp('lights', x, 122);

    w.addProp('stallToy', 200, 204);
    w.addProp('stallSweet', 336, 204);
    w.addProp('stallBalloon', 56, 244);
    w.addProp('fuchkaCart', 264, 256);
    w.addProp('signMela', 196, 300);
    w.addProp('bench', 110, 312);
    w.addProp('bench', 350, 312);
    w.addProp('banyan', 432, 204);
    w.addProp('arch', 432, 280);
    for (const [x, y] of [[160, 172], [300, 172], [384, 244], [228, 302], [420, 332]] as const) w.addProp('bush', x, y);
    for (const [x, y] of [[408, 292], [456, 294], [432, 302], [424, 262], [442, 266]] as const) w.addProp('petals', x, y);

    // --- people
    this.player = new Entity('mithi', 'mela');
    this.player.x = 96;
    this.player.y = 180;
    this.player.dir = 'down';

    this.dip = new Entity('dip', 'mela');
    this.dip.x = 150;
    this.dip.y = 280;
    this.dip.dir = 'up';
    this.attachCompanion(this.dip, 22);
    this.dipSolid = { x: this.dip.x - 6, y: this.dip.y - 5, w: 12, h: 10 };
    w.solids.push(this.dipSolid);

    this.vendor = new Entity('vendor', 'vendor');
    this.vendor.x = 304;
    this.vendor.y = 254;
    this.vendor.dir = 'left';
    const guestA = new Entity('guestA', 'guestA');
    guestA.x = 214;
    guestA.y = 220;
    guestA.dir = 'up';
    const guestB = new Entity('guestB', 'guestB');
    guestB.x = 322;
    guestB.y = 222;
    guestB.dir = 'up';
    const guestC = new Entity('guestC', 'guestC');
    guestC.x = 124;
    guestC.y = 316;
    guestC.dir = 'right';
    this.npcs.push(this.vendor, guestA, guestB, guestC);
    for (const n of this.npcs) w.addSolid({ x: n.x - 5, y: n.y - 4, w: 10, h: 8 });

    this.dustColor = 'rgba(255, 226, 170, 0.6)';
    this.ambient = { tint: 'rgba(48, 24, 70, 0.28)', bloom: 0.55 };
    this.vignette = 0.55;

    // --- hotspots
    this.hotspots.push(
      {
        id: 'meet',
        x: 150,
        y: 280,
        r: 34,
        prompt: 'Talk to Dip',
        marker: true,
        enabled: false,
        onInteract: () => this.meetDip(),
      },
      {
        id: 'fuchka',
        x: 264,
        y: 266,
        r: 30,
        prompt: 'Get fuchka',
        marker: true,
        enabled: false,
        onInteract: () => this.eatFuchka(),
      },
      {
        id: 'arch',
        x: 432,
        y: 276,
        r: 28,
        prompt: 'Talk under the arch',
        marker: true,
        enabled: false,
        onInteract: () => this.propose(),
      },
    );
  }

  enter(): void {
    super.enter();
    this.state = 'intro';
    this.night = 0;
    this.nightTarget = 0;
    this.plateT = 0;
    this.queue = [];
    this.controls = false;
    for (const h of this.hotspots) h.enabled = false;
    ui.reset({ screen: 'play', banner: CHAPTERS[1].banner, objective: null });
    audio.playMusic('mela');
    this.after(0.9, () => {
      this.sc.showCard(
        {
          title: 'Sports Night, 2020',
          text: 'Class 10 Dip didn’t know who the girl from Facebook was... until Sports Night.',
          button: 'Begin',
        },
        () => {
          this.state = 'explore';
          this.controls = true;
          this.setHotspot('meet', true);
          ui.set({ objective: 'Find Dip at the waiting spot' });
        },
      );
    });
  }

  // ---- helpers

  /** Mithi / Dip / the fuchka-wala, in their Chapter 1 clothes. */
  protected override line(who: typeof M | typeof D | 'vendor', _outfit: string, name: string, text: string, expr: DialogueLine['expr'] = 'smile'): DialogueLine {
    const outfit = who === 'mithi' || who === 'dip' ? 'mela' : 'vendor';
    return { who, outfit, name: name || (who === 'mithi' ? 'Mithi' : who === 'dip' ? 'Dip' : 'Fuchka-wala'), text, expr };
  }

  /** Dip stops being an obstacle once the two of them are together. */
  private freeDip(): void {
    if (!this.dipSolid) return;
    const i = this.world.solids.indexOf(this.dipSolid);
    if (i >= 0) this.world.solids.splice(i, 1);
    this.dipSolid = null;
  }

  /** Separate two characters that are standing too close to read. */
  private stepApart(min: number): void {
    const dx = this.dip.x - this.player.x;
    const dy = this.dip.y - this.player.y;
    const d = Math.hypot(dx, dy);
    if (d >= min) return;
    // spread along the line between them (side by side when they overlap)
    const ux = d > 0.5 ? dx / d : -1;
    const uy = d > 0.5 ? dy / d : 0;
    const push = (min - d) / 2 + 0.5;
    for (let i = 0; i < 8; i++) {
      this.player.move(-ux * (push / 8), -uy * (push / 8), this.world);
      this.dip.move(ux * (push / 8), uy * (push / 8), this.world);
    }
  }

  override setFollow(enabled: boolean): void {
    if (enabled) this.trail.reset(this.dip.x, this.dip.y);
    super.setFollow(enabled);
  }

  // ---- story beats

  private meetDip(): void {
    this.controls = false;
    this.dip.faceToward(this.player.x, this.player.y);
    this.player.faceToward(this.dip.x, this.dip.y);
    this.freeDip();
    this.stepApart(21);
    audio.sfx('chime');
    this.dip.setEmote('exclaim', 1.4);
    this.sc.say(
      [
        this.line(D, '', '', 'Wait... YOU are মিথি❤️ from Facebook?!', 'panic'),
        this.line(M, '', '', 'Surprise! Come on, let’s get fuchka first.', 'happy'),
      ],
      () => {
        this.hearts(this.dip.x, this.dip.y - 30, 5);
        this.state = 'toFuchka';
        this.controls = true;
        this.setHotspot('meet', false);
        this.setHotspot('fuchka', true);
        this.setFollow(true);
        ui.set({ objective: 'Walk together to the fuchka cart' });
      },
    );
  }

  private eatFuchka(): void {
    this.controls = false;
    this.setHotspot('fuchka', false);
    this.player.faceToward(this.vendor.x, this.vendor.y);
    this.dip.faceToward(this.vendor.x, this.vendor.y);
    this.vendor.dir = 'left';
    this.sc.say(
      [
        this.line('vendor', '', '', 'Fuchka! Fuchka! Crispy, spicy, tangy!'),
        this.line(M, '', '', 'Two plates, please!', 'happy'),
      ],
      () => {
        this.state = 'eating';
        ui.set({ objective: null });
        this.plateT = 3.2;
        this.biteT = 0.5;
        this.bites = 0;
        audio.sfx('pop');
      },
    );
  }

  private finishEating(): void {
    this.state = 'talk';
    this.hearts(this.player.x, this.player.y - 30, 6);
    this.hearts(this.dip.x, this.dip.y - 30, 6);
    this.sc.say(
      [
        this.line(D, '', '', 'Spicy!! But so worth it.', 'happy'),
        this.line(M, '', '', 'Best fuchka in Swarupkati. Obviously.', 'happy'),
      ],
      () => {
        this.state = 'toArch';
        this.controls = true;
        this.setHotspot('arch', true);
        ui.set({ objective: 'Find the fairy-lit arch under the banyan' });
      },
    );
  }

  private propose(): void {
    this.controls = false;
    this.setHotspot('arch', false);
    this.player.faceToward(this.dip.x, this.dip.y);
    this.dip.faceToward(this.player.x, this.player.y);
    this.sparkles(432, 240, 8, 60);
    this.sc.say(
      [
        this.line(M, '', '', 'Dip... I’ve been wanting to ask you something.', 'shy'),
        this.line(M, '', '', 'That night on the phone, I already knew. Will you be mine?', 'love'),
      ],
      () => {
        audio.sfx('sweat');
        this.dip.setEmote('sweat', 2.4);
        this.hearts(this.player.x, this.player.y - 32, 4);
        this.sc.say([this.line(D, '', '', 'W-wait—this is my first time! My brain just crashed... give me a second!', 'panic')], () => {
          this.state = 'call';
          this.nightTarget = 1;
          audio.playMusic('night');
          ui.set({ objective: null });
          this.after(1.2, () => {
            this.ringT = 0;
            audio.sfx('ring');
            this.ringStop = audio.startRing();
          });
        });
      },
    );
  }

  private ringStop: (() => void) | null = null;

  private answerCall(): void {
    this.ringStop?.();
    this.ringStop = null;
    audio.sfx('select');
    this.sc.say(
      [
        this.line(D, '', 'Dip 📞', 'Hey... I was too nervous at the mela.', 'shy'),
        this.line(D, '', 'Dip 📞', 'Yes. A thousand times yes.', 'love'),
      ],
      () => {
        this.hearts(this.player.x, this.player.y - 30, 8);
        this.hearts(this.dip.x, this.dip.y - 30, 8);
        audio.sfx('chime');
        this.after(0.5, () => {
          this.reveal('arch', () => {
            this.state = 'end';
            this.sc.showCard(
              {
                title: 'To be continued…',
                text: 'After Class 10, different colleges pulled us onto different roads—but never apart.\n\nChapter 2 — Kuakata: The Ocean & Our Little Secret',
                button: 'Continue',
              },
              () => this.sc.goto('ch2'),
            );
          });
        });
      },
    );
  }

  // ---- frame

  protected override ambientTick(dt: number): void {
    // dusk → night
    if (this.night !== this.nightTarget) {
      this.night = Math.min(this.nightTarget, this.night + dt * 0.5);
      const k = this.night;
      const a = 0.28 + 0.34 * k;
      this.ambient = { tint: `rgba(${Math.round(48 - 34 * k)}, ${Math.round(24 - 8 * k)}, ${Math.round(70 + 14 * k)}, ${a.toFixed(3)})`, bloom: 0.55 + 0.4 * k };
    }

    // fireflies + stage notes
    this.fireflies(dt);
    this.noteT -= dt;
    if (this.noteT <= 0 && this.state !== 'call' && this.state !== 'end') {
      this.noteT = 0.5;
      this.notes(96, 120, 80);
    }

    // eating
    if (this.state === 'eating') {
      this.plateT -= dt;
      this.biteT -= dt;
      if (this.biteT <= 0 && this.bites < 3) {
        this.biteT = 0.75;
        this.bites++;
        audio.sfx('eat');
        this.hearts(this.player.x, this.player.y - 34, 2);
        this.hearts(this.dip.x, this.dip.y - 34, 2);
      }
      if (this.plateT <= 0) this.finishEating();
    }

    if (this.state === 'call' && this.ringStop) this.ringT += dt;
  }

  override update(dt: number): void {
    if (this.state === 'call' && this.ringStop) {
      this.player.moving = false;
      this.dip.moving = false;
      this.camera.offY = -26;
      this.camera.follow(this.player.x, this.player.y, this.sc.viewW, this.sc.viewH, this.world.width, this.world.height, dt);
      this.camera.update();
      ui.set({ prompt: 'Answer the call' });
      if (this.sc.input.consume('action')) {
        this.sc.input.clear();
        this.answerCall();
      }
      return;
    }
    this.camera.offY = 0;
    super.update(dt);
  }

  protected override extraDrawables(cx: number, cy: number): Drawable[] {
    if (this.plateT <= 0) return [];
    const plate = fuchkaPlate();
    const out: Drawable[] = [];
    const bite = this.bites;
    for (const e of [this.player, this.dip]) {
      out.push({
        y: e.y + 1,
        draw: (c) => {
          const x = Math.round(e.x - 9 - cx);
          const y = Math.round(e.y - 13 - cy + Math.sin(this.plateT * 9) * 1);
          c.drawImage(plate, x, y);
          // nibble the fuchka away
          c.fillStyle = '#c98a4a';
          for (let i = 0; i < bite; i++) {
            c.fillRect(x + 3 + i * 4, y, 3, 3);
            c.fillRect(x + 3 + i * 4, y + 3, 3, 1);
          }
        },
      });
    }
    return out;
  }

  protected override overlay(ctx: CanvasRenderingContext2D): void {
    if (this.state !== 'call' || !this.ringStop) return;
    const { viewW, viewH } = this.sc;
    const cx = Math.round(viewW / 2);
    const cy = Math.round(viewH * 0.25);
    const t = this.ringT;
    const shake = Math.round(Math.sin(t * 40) * (Math.sin(t * 6) > 0 ? 2 : 0));

    // expanding pixel rings
    ctx.fillStyle = '#ffd86b';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.9 + i / 3) % 1;
      ctx.globalAlpha = (1 - ph) * 0.7;
      pixelRing(ctx, cx, cy, Math.round(24 + ph * 30));
    }
    ctx.globalAlpha = 1;

    // phone body (16 x 26)
    const s = 3;
    const w = 16 * s;
    const h = 26 * s;
    const x = Math.round(cx - w / 2) + shake;
    const y = Math.round(cy - h / 2);
    ctx.fillStyle = '#231a2e';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillRect(x - 2, y - 6, w + 4, 2);
    ctx.fillRect(x - 2, y + h + 4, w + 4, 2);
    ctx.fillStyle = '#2c2444';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#16182d';
    ctx.fillRect(x, y, w, h);
    // screen
    ctx.fillStyle = '#3b6cf0';
    ctx.fillRect(x + 4, y + 10, w - 8, h - 22);
    // caller avatar + name bars
    ctx.fillStyle = '#ffd0e0';
    ctx.fillRect(x + w / 2 - 10, y + 16, 20, 20);
    ctx.fillStyle = '#f25f7a';
    ctx.fillRect(x + w / 2 - 10, y + 26, 20, 10);
    ctx.fillStyle = '#eab184';
    ctx.fillRect(x + w / 2 - 6, y + 18, 12, 10);
    ctx.fillStyle = '#1b1622';
    ctx.fillRect(x + w / 2 - 7, y + 16, 14, 5);
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(x + w / 2 - 16, y + 42, 32, 3);
    ctx.fillStyle = 'rgba(255,248,238,0.55)';
    ctx.fillRect(x + w / 2 - 10, y + 48, 20, 2);
    // green / red call buttons
    const blink = Math.sin(t * 7) > 0;
    ctx.fillStyle = blink ? '#5fe08a' : '#3fbf6a';
    ctx.fillRect(x + 10, y + h - 26, 16, 16);
    ctx.fillRect(x + 12, y + h - 28, 12, 2);
    ctx.fillStyle = '#ff5f7a';
    ctx.fillRect(x + w - 26, y + h - 26, 16, 16);
    ctx.fillRect(x + w - 24, y + h - 28, 12, 2);
    // speaker slit
    ctx.fillStyle = '#3a3f66';
    ctx.fillRect(x + w / 2 - 8, y + 4, 16, 2);
  }
}
