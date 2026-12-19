/** Chapter 4B — home sweet home. Cake, candles, fireworks, and a letter. */
import type { SceneContext } from '../core/game';
import { TopDown } from './topdown';
import { World, type Drawable, type PlacedProp } from '../core/world';
import { getProp } from '../props';
import { Entity } from '../core/entity';
import { ui } from '../core/ui';
import { audio } from '../audio';
import { CHAPTERS } from '../../config';
import { drawText, textWidth } from '../core/font';
import { Pix } from '../core/pix';
import { tile } from '../tiles';
import '../props/all';

/**
 * w pink wall · b wall with skirting board · f floor
 * The room is three wall rows tall so the wallpaper is always in view.
 */
const MAP = [
  'wwwwwwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwwwwwww',
  'bbbbbbbbbbbbbbbbbbbb',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
  'ffffffffffffffffffff',
];

const BED_X = 62;
const BED_Y = 96;
const DESK_X = 246;
const DESK_Y = 86;
const CAKE_X = 160;
const CAKE_Y = 134;

const FIREWORK_COLORS = ['#ff5f7a', '#ffd86b', '#8fe3ff', '#b9f27c', '#c79bff', '#ff9d3c'] as const;

type State = 'intro' | 'explore' | 'desk' | 'bed' | 'photo' | 'cake' | 'party' | 'letter';

export class Chapter4BScene extends TopDown {
  readonly id = 'ch4b';
  readonly music = 'home' as const;
  private state: State = 'intro';
  private dip!: Entity;
  private cake!: PlacedProp;
  private note: HTMLCanvasElement;
  private fwT = 0;

  constructor(sc: SceneContext) {
    super(sc);
    this.world = new World(MAP, {
      w: { tile: 'pinkWall' },
      b: { tile: 'pinkBase' },
      f: { tile: 'floor' },
    });
    const w = this.world;
    this.camera.center = true;

    // --- furniture
    w.addProp('bed', BED_X, BED_Y);
    w.addProp('window', 124, 54);
    w.addProp('window', 196, 54);
    w.addProp('fairyLights', 110, 24);
    w.addProp('fairyLights', 206, 24);
    w.addProp('desk', DESK_X, DESK_Y);
    w.addProp('sofa', 282, 150);
    w.addProp('plant', 304, 92);
    w.addProp('plant', 22, 150);
    w.addProp('balloons', 286, 108);
    w.addProp('gift', 100, 140);
    w.addProp('gift', 116, 146);
    w.addProp('cakeTable', CAKE_X, CAKE_Y);
    this.cake = w.addProp('cake', CAKE_X, CAKE_Y - 2);
    w.addProp('flowerPot', 206, 150);

    // the checklist pinned above the desk: "2-2 SEMESTER: DONE" with a tick
    const text = '2-2 SEMESTER: DONE';
    const note = new Pix(textWidth(text) + 12, 13);
    note.rect(0, 0, note.w, 13, '#fff3a8');
    note.hline(0, 0, note.w, '#ffe066').hline(0, 12, note.w, '#e8c84a');
    note.vline(0, 0, 13, '#ffe066').vline(note.w - 1, 0, 13, '#e8c84a');
    drawText(note, 3, 4, text, '#b3203a');
    // the tick
    const tx = note.w - 8;
    note.px(tx, 7, '#2f9e55').px(tx + 1, 8, '#2f9e55').px(tx + 2, 7, '#2f9e55').px(tx + 3, 6, '#2f9e55').px(tx + 4, 5, '#2f9e55');
    note.px(tx + 4, 4, '#2f9e55').px(tx + 5, 3, '#2f9e55');
    this.note = note.canvas;

    // --- the two of them, home clothes
    this.player = new Entity('mithi', 'home');
    this.player.x = CAKE_X;
    this.player.y = 176;
    this.player.dir = 'up';
    this.dip = new Entity('dip', 'home');
    this.dip.x = CAKE_X - 20;
    this.dip.y = 180;
    this.dip.dir = 'up';
    this.attachCompanion(this.dip, 20);
    this.setFollow(true);

    this.ambient = { tint: 'rgba(60, 20, 50, 0.2)', bloom: 0.75 };
    this.vignette = 0.4;

    this.hotspots.push(
      {
        id: 'desk',
        x: DESK_X - 6,
        y: DESK_Y + 12,
        r: 30,
        prompt: 'Look at the desk',
        marker: true,
        enabled: false,
        onInteract: () => this.desk(),
      },
      {
        id: 'bed',
        x: BED_X + 14,
        y: BED_Y + 8,
        r: 32,
        prompt: 'Curl up under the blanket',
        marker: true,
        heart: true,
        enabled: false,
        onInteract: () => this.bed(),
      },
      {
        id: 'cake',
        x: CAKE_X,
        y: CAKE_Y + 14,
        r: 32,
        prompt: 'Blow out the candles',
        marker: true,
        enabled: false,
        onInteract: () => this.blowCandles(),
      },
    );
  }

  enter(): void {
    super.enter();
    this.state = 'intro';
    this.queue = [];
    this.controls = false;
    this.fwT = 0;
    this.player.setOutfit('home');
    this.dip.setOutfit('home');
    this.player.lying = false;
    this.dip.lying = false;
    this.player.sortBias = 0;
    this.dip.sortBias = 0;
    for (const h of this.hotspots) h.enabled = false;
    ui.reset({ screen: 'play', banner: CHAPTERS[5].banner, objective: null, tracker: null });
    audio.playMusic('home');
    this.after(0.9, () =>
      this.intro(
        'Home Sweet Home',
        'The wedding is over, the guests have gone home, and the house is finally quiet. Just the two of you—and one more surprise.',
        () => {
          this.state = 'explore';
          this.controls = true;
          this.goal('desk', 'Look at the desk');
        },
      ),
    );
  }

  // ---------------- story beats

  private desk(): void {
    this.state = 'desk';
    this.controls = false;
    this.player.faceToward(DESK_X, DESK_Y);
    this.dip.faceToward(DESK_X, DESK_Y);
    this.sparkles(DESK_X - 6, DESK_Y - 24, 6, 20);
    audio.sfx('chime');
    this.sc.say(
      [
        this.line('mithi', 'home', 'Mithi', '2-2 Semester: DONE. No more exams, no more all-nighters.', 'happy'),
        this.line('dip', 'home', 'Dip', 'And no more sharing my headphones while you watched tutorials.', 'happy'),
        this.line('mithi', 'home', 'Mithi', 'That was bonding. Now—what’s that on the table?', 'smile'),
      ],
      () => this.free('bed', 'Curl up under your blanket'),
    );
  }

  private bed(): void {
    this.state = 'bed';
    this.controls = false;
    this.setFollow(false);
    // both of them tucked in: heads on the pillows, blanket up to the chin
    this.player.x = BED_X - 18;
    this.player.y = BED_Y - 10;
    this.player.dir = 'down';
    this.player.lying = true;
    this.player.sortBias = 12;
    this.dip.x = BED_X + 18;
    this.dip.y = BED_Y - 10;
    this.dip.dir = 'down';
    this.dip.lying = true;
    this.dip.sortBias = 12;
    this.hearts(BED_X, BED_Y - 40, 6);
    audio.sfx('chime');
    this.after(0.8, () =>
      this.sc.say(
        [
          this.line('dip', 'home', 'Dip', 'Same blanket, same you. I still can’t believe this is my life now.', 'love'),
          this.line('mithi', 'home', 'Mithi', 'Don’t get used to it. You’re still on dish duty.', 'happy'),
        ],
        () => {
          this.state = 'photo';
          this.reveal('home', () => {
            // out of bed again
            this.player.lying = false;
            this.dip.lying = false;
            this.player.sortBias = 0;
            this.dip.sortBias = 0;
            this.player.x = BED_X + 30;
            this.player.y = BED_Y + 26;
            this.player.dir = 'down';
            this.dip.x = BED_X + 50;
            this.dip.y = BED_Y + 28;
            this.dip.dir = 'down';
            this.free('cake', 'Blow out the candles on the cake');
          });
        },
      ),
    );
  }

  private blowCandles(): void {
    this.state = 'cake';
    this.controls = false;
    for (const h of this.hotspots) h.enabled = false;
    ui.set({ objective: null });
    this.player.faceToward(CAKE_X, CAKE_Y);
    this.dip.faceToward(CAKE_X, CAKE_Y);
    audio.sfx('blow');
    this.after(0.45, () => {
      // swap to the blown-out cake and let the smoke rise
      this.cake.hidden = true;
      this.cake = this.world.addProp('cakeBlown', CAKE_X, CAKE_Y - 2);
      audio.sfx('puff');
      for (let i = 0; i < 9; i++) {
        this.particles.spawn({
          x: CAKE_X - 6 + Math.random() * 12,
          y: CAKE_Y - 30,
          kind: 'smoke',
          vx: (Math.random() - 0.5) * 8,
          vy: -14 - Math.random() * 10,
          life: 1.6 + Math.random() * 0.8,
          sway: 3,
          glow: true,
          soft: true,
        });
      }
    });
    this.after(1.5, () => this.startParty());
  }

  private startParty(): void {
    this.state = 'party';
    this.fwT = 1.6;
    // dim the room so the fireworks pop
    this.ambient = { tint: 'rgba(20, 8, 40, 0.6)', bloom: 1 };
    this.vignette = 0.65;
    audio.playMusic('birthday');
    this.player.dir = 'down';
    this.dip.dir = 'down';
    this.after(1.6, () =>
      this.sc.say(
        [
          this.line('dip', 'home', 'Dip', 'Happy Birthday, Mithi!', 'happy'),
          this.line('mithi', 'home', 'Mithi', 'You remembered... I thought with the wedding you’d forget.', 'shy'),
          this.line('dip', 'home', 'Dip', 'Forget? I’ve been hiding this cake for three days.', 'love'),
        ],
        () => {
          // every memory is unlocked now: the letter opens the whole gallery
          ui.unlockAll();
          this.after(2.4, () => {
            this.state = 'letter';
            this.sc.showLetter(() => {
              this.ambient = { tint: 'rgba(60, 20, 50, 0.2)', bloom: 0.75 };
              this.vignette = 0.4;
              audio.playMusic('title');
              this.sc.goto('title');
            });
          });
        },
      ),
    );
  }

  /** Hand control back and point at the next thing to do. */
  private free(next: string, objective: string): void {
    this.state = 'explore';
    this.controls = true;
    this.setFollow(true);
    this.trail.reset(this.dip.x, this.dip.y);
    this.goal(next, objective);
  }

  // ---------------- frame

  protected override ambientTick(dt: number): void {
    if (this.state !== 'party' && this.state !== 'letter') return;
    this.fwT -= dt;
    if (this.fwT <= 0) {
      this.fwT = 0.45 + Math.random() * 0.5;
      const c = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      this.firework(40 + Math.random() * 240, 60 + Math.random() * 70, c, 26);
    }
    // hearts float up from the two of them, notes drift across the room
    if (Math.random() < dt * 4) this.hearts(CAKE_X + (Math.random() - 0.5) * 50, CAKE_Y + 30, 1);
    if (Math.random() < dt * 3) this.notes(CAKE_X, CAKE_Y - 10, 140);
  }

  /** Fill the screen around the room with floorboards and pink wall. */
  protected override backdrop(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { viewW, viewH } = this.sc;
    const floor = tile('floor', 0);
    const wall = tile('pinkWall', 0);
    const wallEnd = 3 * 16;
    const x0 = Math.floor(cx / 16) * 16;
    const y0 = Math.floor(cy / 16) * 16;
    for (let y = y0; y < cy + viewH; y += 16) {
      for (let x = x0; x < cx + viewW; x += 16) {
        ctx.drawImage(y < wallEnd ? wall : floor, Math.round(x - cx), Math.round(y - cy));
      }
    }
    // the skirting line carries on past the room
    ctx.fillStyle = '#e59db3';
    ctx.fillRect(0, Math.round(wallEnd - cy), viewW, 2);
  }

  protected override extraDrawables(cx: number, cy: number): Drawable[] {
    const out: Drawable[] = [];
    if (this.player.lying) {
      // draw the blanket back over the two heads so they look tucked in
      const bed = getProp('bed').frames[0];
      out.push({
        y: BED_Y + 14,
        draw: (ctx) => ctx.drawImage(bed, 0, 27, 72, 25, Math.round(BED_X - 36 - cx), Math.round(BED_Y - 25 - cy), 72, 25),
      });
    }
    // the "2-2 DONE" sticky note sits on the wall above the desk
    out.push({
        y: DESK_Y - 20,
        draw: (ctx) => {
          const x = Math.round(DESK_X - this.note.width / 2 - this.camera.rx);
          const y = Math.round(DESK_Y - 62 - this.camera.ry);
          ctx.fillStyle = '#231a2e';
          ctx.fillRect(x - 1, y - 1, this.note.width + 2, this.note.height + 2);
          ctx.drawImage(this.note, x, y);
          // a pin
          ctx.fillStyle = '#e0354f';
          ctx.fillRect(x + Math.floor(this.note.width / 2) - 1, y - 2, 2, 2);
        },
    });
    return out;
  }
}
