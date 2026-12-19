/** Chapter 2 — Kuakata: the ocean, five seashells, and one very awkward phone call. */
import type { SceneContext } from '../core/game';
import { TopDown } from './topdown';
import { World, type Drawable, type Light } from '../core/world';
import { Entity } from '../core/entity';
import { ui } from '../core/ui';
import { audio } from '../audio';
import { CHAPTERS } from '../../config';
import { drawText } from '../core/font';
import { Pix } from '../core/pix';
import { icon } from '../tiles';
import type { Rect } from '../core/types';
import '../props/all';

const T = 16;
const COLS = 34;
const ROWS = 26;

const MAP = [
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'tttttttttttttttttttttttttttttttt',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'dddddddddddddddddddddddddddddddddd',
  'dddddddddddddddddddddddddddddddddd',
  'ssssssssssssssssssssssssssssssssss',
];

/** Where the sand ends and the sea begins. */
const SHORE_Y = 23 * T;
/** Highest the waterline can climb. */
const MAX_REACH = 58;

/** The parents call when this many shells have been found. */
const CALL_AT = 3;

const SHELLS = [
  { x: 70, y: 300 },
  { x: 170, y: 330 },
  { x: 286, y: 296 },
  { x: 390, y: 326 },
  { x: 486, y: 304 },
] as const;

type State = 'intro' | 'shells' | 'call' | 'toBench' | 'sunset' | 'photo' | 'end';

export class Chapter2Scene extends TopDown {
  readonly id = 'ch2';
  readonly music = 'ch2' as const;
  private state: State = 'intro';
  private dip!: Entity;
  private found = 0;
  private callDone = false;
  private shells: Array<{ x: number; y: number; taken: boolean; t: number }> = [];
  private ringStop: (() => void) | null = null;
  private sunset = 0;
  private sunsetTarget = 0;
  private gullT = 0;
  private flashT = 0;
  private seaSolid: Rect;
  private sign: HTMLCanvasElement;

  constructor(sc: SceneContext) {
    super(sc);
    this.world = new World(MAP, {
      r: { tile: 'grass' },
      w: { tile: 'wetSand' },
      t: { tile: 'beachSand' },
      d: { tile: 'water' },
      s: { tile: 'waterDeep' },
    });
    const w = this.world;
    // the sea is off-limits
    this.seaSolid = { x: 0, y: SHORE_Y + 6, w: COLS * T, h: ROWS * T };
    w.solids.push(this.seaSolid);

    // --- scenery: grass edge at the top, palms and a hut, then open sand
    for (const [x, y] of [[40, 196], [132, 184], [236, 190], [330, 182], [430, 192], [512, 186]] as const) {
      w.addProp('palm', x, y);
    }
    w.addProp('beachHut', 78, 178);
    w.addProp('tree', 28, 160);
    w.addProp('tree', 500, 156);
    w.addProp('bush', 170, 168);
    w.addProp('bush', 462, 170);
    w.addProp('signPost', 300, 196);
    w.addProp('beachBench', 262, 300);
    w.addProp('umbrella', 420, 250);
    w.addProp('beachFire', 120, 246);
    w.addProp('crab', 150, 322);
    w.addProp('crab', 352, 338);
    w.addProp('boat', 210, 398);
    w.addProp('boat', 440, 404);
    w.addProp('sandcastle', 188, 264);
    w.addProp('beachTowel', 352, 268);
    w.addProp('starfish', 126, 300);
    w.addProp('starfish', 322, 296);
    w.addProp('starfish', 456, 262);
    w.addProp('driftwood', 474, 284);

    // signpost lettering
    const sign = new Pix(32, 9);
    drawText(sign, 2, 2, 'KUAKATA', '#5c3824');
    this.sign = sign.canvas;

    // --- people
    this.player = new Entity('mithi', 'beach');
    this.player.x = 262;
    this.player.y = 216;
    this.player.dir = 'down';
    this.dip = new Entity('dip', 'beach');
    this.dip.x = 242;
    this.dip.y = 220;
    this.dip.dir = 'down';
    this.attachCompanion(this.dip, 20);
    this.setFollow(true);

    this.dustColor = 'rgba(255, 236, 190, 0.7)';
    this.ambient = { tint: 'rgba(255, 150, 80, 0.16)', bloom: 0.25 };
    this.vignette = 0.42;

    this.shells = SHELLS.map((s, i) => ({ ...s, taken: false, t: i * 0.8 }));

    // --- hotspots
    this.hotspots.push({
      id: 'bench',
      x: 262,
      y: 308,
      r: 30,
      prompt: 'Sit together',
      marker: true,
      heart: true,
      enabled: false,
      onInteract: () => this.sitTogether(),
    });
  }

  enter(): void {
    super.enter();
    this.state = 'intro';
    this.found = 0;
    this.callDone = false;
    this.flashT = 0;
    this.sunset = 0;
    this.sunsetTarget = 0;
    this.queue = [];
    this.controls = false;
    this.shells.forEach((s, i) => {
      s.taken = false;
      s.t = i * 0.8;
    });
    for (const h of this.hotspots) h.enabled = false;
    ui.reset({ screen: 'play', banner: CHAPTERS[2].banner, objective: null, tracker: 'Shells 0/5' });
    audio.playMusic('ch2');
    this.after(0.9, () =>
      this.intro(
        'Kuakata Beach',
        'The two of you ran away to see the ocean. Dip brought a camera; Mithi brought a secret.',
        () => {
          this.state = 'shells';
          this.controls = true;
          ui.set({ objective: 'Collect glowing seashells along the shore' });
        },
      ),
    );
  }

  exit(): void {
    this.ringStop?.();
    this.ringStop = null;
    ui.set({ flash: 0 });
  }

  // ---- waves

  /** How far the surf has rolled up the beach this frame (world px). */
  private waveReach(t: number): number {
    // two overlapping swells so the waterline never looks mechanical
    return 34 + Math.sin(t * 0.8) * 14 + Math.sin(t * 0.33 + 1.3) * 7;
  }

  protected override groundOverlay(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { viewW, time } = this.sc;
    const reach = Math.min(MAX_REACH, this.waveReach(time));
    // the previous wave, still draining back
    const reach2 = Math.min(MAX_REACH, this.waveReach(time - 1.6)) * 0.5;
    const seaTop = SHORE_Y;
    ctx.save();
    for (let x = Math.max(0, cx - 2); x < Math.min(this.world.width, cx + viewW + 2); x++) {
      const sx = Math.round(x - cx);
      // per-column wobble so the foam line is scalloped
      const wob = Math.sin(x * 0.19) * 2.5 + Math.sin(x * 0.06 + 1) * 2.5;
      const edge = Math.round(seaTop - reach + wob);
      const wet = Math.round(seaTop - Math.min(MAX_REACH + 4, Math.max(reach, reach2 + 16)) + wob);

      // sand the last wave left dark
      ctx.fillStyle = 'rgba(160, 115, 70, 0.22)';
      ctx.fillRect(sx, Math.round(wet - cy), 1, Math.max(0, edge - wet));

      // the thin sheet of water, fading out as it deepens
      ctx.fillStyle = 'rgba(84, 200, 196, 0.62)';
      ctx.fillRect(sx, Math.round(edge - cy), 1, Math.max(0, seaTop - edge));
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = `rgba(84, 200, 196, ${(0.5 * (1 - i / 10)).toFixed(2)})`;
        ctx.fillRect(sx, Math.round(seaTop + i - cy), 1, 1);
      }
      ctx.fillStyle = 'rgba(184, 240, 232, 0.35)';
      ctx.fillRect(sx, Math.round(edge + 3 - cy), 1, Math.max(0, seaTop - edge - 4));

      // foam at the leading edge, with bubbles trailing behind
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillRect(sx, Math.round(edge - cy), 1, 2);
      if ((x * 7 + Math.floor(time * 5)) % 6 < 2) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(sx, Math.round(edge + 4 + ((x * 3) % 4) - cy), 1, 1);
      }
      // lace left behind as the water pulls back
      if ((x * 5) % 9 < 4) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillRect(sx, Math.round(wet - cy), 1, 1);
      }
    }
    ctx.restore();

    // sunset reflection on the water
    const sunX = Math.round(this.world.width / 2 - cx);
    for (let i = 0; i < 26; i++) {
      const y = SHORE_Y + 8 + i * 4;
      const half = 10 + i * 1.4 + Math.sin(time * 2 + i) * 3;
      ctx.fillStyle = `rgba(255, ${200 - i * 3}, ${120 - i * 2}, ${0.5 - i * 0.014})`;
      ctx.fillRect(Math.round(sunX - half), Math.round(y - cy), Math.round(half * 2), 1);
    }
    ctx.restore();

    // sunlight dancing on the water
    this.shimmer(ctx, cx, cy, { x: 0, y: SHORE_Y + 10, w: this.world.width, h: this.world.height - SHORE_Y - 10 }, time);

    // seashells
    const spr = icon('shellGlow');
    for (const s of this.shells) {
      if (s.taken) continue;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3 + s.t);
      const x = Math.round(s.x - cx - spr.width / 2);
      const y = Math.round(s.y - cy - spr.height / 2);
      ctx.globalAlpha = 0.25 + pulse * 0.35;
      ctx.fillStyle = '#fff6c9';
      ctx.fillRect(x - 3, y - 2, spr.width + 6, spr.height + 4);
      ctx.globalAlpha = 1;
      ctx.drawImage(spr, x, y);
      // sparkle
      if (pulse > 0.6) ctx.drawImage(icon('sparkle'), x + 6, y - 5);
    }

  }

  protected override extraDrawables(cx: number, cy: number): Drawable[] {
    // signpost lettering, drawn just after the sign itself
    return [{ y: 196.5, draw: (c) => c.drawImage(this.sign, Math.round(300 - 16 - cx), Math.round(196 - 28 - cy)) }];
  }

  // ---- story

  private collect(i: number): void {
    const s = this.shells[i];
    s.taken = true;
    this.found++;
    audio.sfx('chime');
    this.sparkles(s.x, s.y - 4, 8, 18);
    this.hearts(s.x, s.y - 8, 3);
    ui.set({ tracker: `Shells ${this.found}/5` });
    if (this.found === CALL_AT) {
      // shell number three: the phone rings
      ui.set({ objective: null });
      this.state = 'call';
      this.controls = false;
      this.after(0.7, () => {
        audio.sfx('ring');
        this.ringStop = audio.startRing();
        this.sc.showChoice({ title: 'Incoming Call: Parents!', icon: '📱', options: ['Receive the call', 'Reject the call'] }, (pick) => {
          this.ringStop?.();
          this.ringStop = null;
          this.parentsCall(pick === 0);
        });
      });
    } else if (this.found >= SHELLS.length && this.callDone) {
      ui.set({ objective: null });
      this.state = 'toBench';
      this.controls = true;
      this.goal('bench', 'Sit together on the bench and watch the sunset');
    }
  }

  private parentsCall(received: boolean): void {
    const lines = received
      ? [
          this.line('mithi', 'beach', 'Mithi', 'Hello, Ma? ...Yes, I’m with Dip. ...No, we didn’t tell anyone. ...Okay. Bye!', 'panic'),
          this.line('dip', 'beach', 'Dip', 'Phew. Our little secret is safe... for now.', 'happy'),
          this.line('mithi', 'beach', 'Mithi', 'Come on. The sun is about to set—let’s sit by the water.', 'smile'),
        ]
      : [
          this.line('dip', 'beach', 'Dip', 'You rejected your mom’s call?! She’s going to think I kidnapped you!', 'panic'),
          this.line('mithi', 'beach', 'Mithi', 'Relax! I’ll call her back... after the sunset.', 'happy'),
          this.line('dip', 'beach', 'Dip', 'You’re impossible. Come on, let’s sit by the water.', 'smile'),
        ];
    this.callDone = true;
    this.sc.say(lines, () => {
      this.state = 'shells';
      this.controls = true;
      const left = SHELLS.length - this.found;
      ui.set({ objective: `Find ${left} more glowing seashell${left === 1 ? '' : 's'}` });
    });
  }

  private sitTogether(): void {
    this.state = 'sunset';
    this.controls = false;
    for (const h of this.hotspots) h.enabled = false;
    ui.set({ objective: null });
    this.setFollow(false);
    // both sit on the bench, facing the sea
    this.player.x = 255;
    this.player.y = 304;
    this.player.dir = 'down';
    this.dip.x = 270;
    this.dip.y = 304;
    this.dip.dir = 'down';
    this.sunsetTarget = 1;
    this.camera.offY = 30;
    audio.sfx('chime');
    this.after(1.6, () => {
      // seagulls glide across the orange sky
      for (let i = 0; i < 7; i++) {
        this.particles.spawn({
          x: this.camera.x - 10 + Math.random() * 40,
          y: this.camera.y + 30 + Math.random() * 40,
          kind: 'gull',
          vx: 26 + Math.random() * 16,
          vy: -3 + Math.random() * 5,
          life: 9,
          sway: 2,
          glow: true,
          soft: true,
        });
      }
    });
    this.after(2.4, () =>
      this.sc.say(
        [
          this.line('dip', 'beach', 'Dip', 'The sky looks like the samosa I had for lunch.', 'happy'),
          this.line('mithi', 'beach', 'Mithi', 'You’re so romantic. ...But yes, it’s beautiful.', 'happy'),
          this.line('dip', 'beach', 'Dip', 'Wait—don’t move. I want to remember this exact second.', 'love'),
        ],
        () => {
          audio.sfx('unlock');
          this.flash();
          this.state = 'photo';
          this.reveal('kuakata', () => {
            this.state = 'end';
            this.sc.showCard(
              {
                title: 'To be continued…',
                text: 'A few months later, the same two people walked into a CSE classroom at UAP.\n\nChapter 3 — UAP & Our Dhaka Evenings',
                button: 'Continue',
              },
              () => this.sc.goto('ch3'),
            );
          });
        },
      ),
    );
  }

  /** A quick white camera flash (driven from ambientTick). */
  private flash(): void {
    this.flashT = 0.4;
  }

  // ---- frame

  protected override ambientTick(dt: number): void {
    if (this.flashT > 0) {
      this.flashT = Math.max(0, this.flashT - dt);
      ui.set({ flash: Math.sin((1 - this.flashT / 0.4) * Math.PI) });
    }

    // sky deepens as the sun goes down
    if (this.sunset !== this.sunsetTarget) {
      this.sunset = Math.min(this.sunsetTarget, this.sunset + dt * 0.8);
      const k = this.sunset;
      this.ambient = {
        tint: `rgba(${Math.round(255 - 120 * k)}, ${Math.round(150 - 96 * k)}, ${Math.round(80 + 60 * k)}, ${(0.16 + 0.3 * k).toFixed(3)})`,
        bloom: 0.25 + 0.5 * k,
      };
      this.vignette = 0.42 + 0.2 * k;
    }

    for (const s of this.shells) s.t += dt;

    // walking near a shell picks it up
    if (this.state === 'shells') {
      this.shells.forEach((s, i) => {
        if (!s.taken && Math.hypot(s.x - this.player.x, s.y - this.player.y) < 13) this.collect(i);
      });
    }

    // drifting gulls
    this.gullT -= dt;
    if (this.gullT <= 0 && this.state !== 'intro') {
      this.gullT = 3.5 + Math.random() * 3;
      this.particles.spawn({
        x: this.camera.x - 12,
        y: this.camera.y + 20 + Math.random() * 50,
        kind: 'gull',
        vx: 22 + Math.random() * 14,
        vy: -2 + Math.random() * 4,
        life: 12,
        sway: 2,
        glow: true,
        soft: true,
      });
    }

    // hearts drift up while they sit together
    if (this.state === 'sunset' && Math.random() < dt * 1.6) this.hearts(262, 270, 1);
  }

  protected override lights(): Light[] {
    if (this.ambient.bloom <= 0.3) return [];
    // the campfire and the hut window glow once it gets dusky
    return [
      { x: 120, y: 236, r: 34, color: '#ff9d3c', flicker: 1 },
      { x: 78, y: 160, r: 30, color: '#ffd86b', flicker: 0.3 },
      { x: 420, y: 240, r: 22, color: '#ffd86b', flicker: 0.2 },
    ];
  }
}
