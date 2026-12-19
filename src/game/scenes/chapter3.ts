/** Chapter 3 — UAP (CSE) & our Dhaka evenings. One map, four connected zones. */
import type { SceneContext } from '../core/game';
import { TopDown } from './topdown';
import { World, type Drawable } from '../core/world';
import { Entity } from '../core/entity';
import { ui } from '../core/ui';
import { audio } from '../audio';
import { CHAPTERS } from '../../config';
import { drawText, textWidth } from '../core/font';
import { Pix } from '../core/pix';
import type { PortraitExpr } from '../core/types';
import '../props/all';

const T = 16;
const COLS = 70;
const ROWS = 38;
const HALF = 34;

/**
 * g grass · m misty grass · p pavement · r road · w water · d deep water
 *
 * North of the road: UAP (left) and Zia Udyan (right).
 * South of the road: the TSC / Ramna Park plaza (left) and Hatirjhil lake (right).
 */
const MAP: string[] = [];
for (let row = 0; row < ROWS; row++) {
  if (row < 19) MAP.push('g'.repeat(HALF) + 'm'.repeat(COLS - HALF));
  else if (row < 21) MAP.push('r'.repeat(COLS));
  else if (row < 26) MAP.push('p'.repeat(HALF) + 'm'.repeat(COLS - HALF));
  else if (row < 33) MAP.push('p'.repeat(HALF) + 'w'.repeat(COLS - HALF));
  else MAP.push('p'.repeat(HALF) + 'd'.repeat(COLS - HALF));
}

const ZONES = {
  uap: { name: 'UAP - Farmgate', x: 0, y: 0, w: HALF * T, h: 19 * T },
  zia: { name: 'Zia Udyan', x: HALF * T, y: 0, w: (COLS - HALF) * T, h: 19 * T },
  tsc: { name: 'DU - TSC & Ramna Park', x: 0, y: 21 * T, w: HALF * T, h: (ROWS - 21) * T },
  hatirjhil: { name: 'Hatirjhil', x: HALF * T, y: 21 * T, w: (COLS - HALF) * T, h: (ROWS - 21) * T },
};

/** Where the pier crosses the lake. */
const PIER_X = 760;
const PIER_TOP = 26 * T;
const PIER_END = PIER_TOP + 116;

type Who = 'mithi' | 'dip';
type Beat = readonly [Who, string, PortraitExpr];

/** The four memories, in the order you find them. */
const MEMORIES: ReadonlyArray<{
  id: string;
  x: number;
  y: number;
  outfit: string;
  place: string;
  prompt: string;
  /** id of the Polaroid this moment unlocks, if any */
  photo: string | null;
  say: readonly Beat[];
}> = [
  {
    id: 'uap',
    x: 170,
    y: 198,
    outfit: 'saree',
    place: 'the UAP canteen',
    prompt: 'Sit together',
    photo: 'uap',
    say: [
      ['dip', 'You came to UAP in a saree on the first day?! Every guy in CSE was staring.', 'happy'],
      ['mithi', 'Let them stare. I only came to see one person.', 'love'],
      ['dip', 'And that one person forgot to say hello because he was too busy admiring.', 'shy'],
    ],
  },
  {
    id: 'zia',
    x: 760,
    y: 208,
    outfit: 'campus',
    place: 'Zia Udyan',
    prompt: 'Sit on the wall',
    photo: 'zia',
    say: [
      ['mithi', 'Same red brick wall, same you. Five winters and nothing has changed.', 'smile'],
      ['dip', 'The mist is nice, but I still can’t see anything when you’re standing here.', 'happy'],
      ['mithi', 'Smooth. Did you rehearse that on the bus?', 'happy'],
    ],
  },
  {
    id: 'tsc',
    x: 186,
    y: 476,
    outfit: 'campus',
    place: 'the TSC cha stall',
    prompt: 'Get two cups of cha',
    photo: null,
    say: [
      ['dip', 'Two cups of cha, one plate of samosas. Our evening routine.', 'happy'],
      ['mithi', 'The samosa is the only thing you finish faster than your assignments.', 'happy'],
      ['dip', 'Hey! Those samosas are emotional support food.', 'panic'],
    ],
  },
  {
    // the evening walk photo is taken on the pier
    id: 'dhaka',
    x: PIER_X,
    y: PIER_END - 14,
    outfit: 'campus',
    place: 'the Hatirjhil pier',
    prompt: 'Lean on the railing',
    photo: 'dhaka',
    say: [
      ['mithi', 'Every evening feels too short with you.', 'shy'],
      ['dip', 'Then let’s make this one longer. Come here.', 'love'],
    ],
  },
];

interface Board {
  x: number;
  y: number;
  w: number;
  canvas: HTMLCanvasElement;
}

type State = 'intro' | 'explore' | 'talk' | 'photo' | 'toPortal' | 'end';

export class Chapter3Scene extends TopDown {
  readonly id = 'ch3';
  readonly music = 'ch3' as const;
  private state: State = 'intro';
  private dip!: Entity;
  private found = 0;
  private boards: Board[] = [];

  constructor(sc: SceneContext) {
    super(sc);
    this.world = new World(MAP, {
      g: { tile: 'grass' },
      m: { tile: 'grassMist' },
      p: { tile: 'pave' },
      r: { tile: 'road' },
      w: { tile: 'water' },
      d: { tile: 'waterDeep' },
    });
    const w = this.world;
    for (const z of Object.values(ZONES)) w.addZone(z);

    // the lake is off-limits except for the pier
    const lakeTop = PIER_TOP + 6;
    const lakeH = ROWS * T - lakeTop;
    w.addSolid({ x: HALF * T, y: lakeTop, w: PIER_X - 16 - HALF * T, h: lakeH });
    w.addSolid({ x: PIER_X + 16, y: lakeTop, w: (COLS - HALF) * T - PIER_X - 16, h: lakeH });

    // ---------------- UAP • Farmgate (north-west)
    w.addProp('campus', 170, 124);
    w.addProp('cafeTable', 112, 208);
    w.addProp('cafeTable', 228, 216);
    w.addProp('tree', 40, 150);
    w.addProp('tree', 300, 150);
    w.addProp('treeBig', 480, 132);
    w.addProp('bush', 86, 178);
    w.addProp('bush', 268, 182);
    w.addProp('cycle', 326, 244);
    w.addProp('lampPost', 96, 152);
    w.addProp('lampPost', 252, 152);

    // ---------------- Zia Udyan (north-east)
    for (const x of [570, 640, 710, 780, 850, 920, 990, 1060]) w.addProp('brickWall', x, 150);
    w.addProp('gate', 710, 158);
    for (const [x, y] of [[580, 224], [660, 254], [812, 250], [880, 258], [950, 230], [1040, 250]] as const) {
      w.addProp('treeMist', x, y);
    }
    w.addProp('mistBank', 620, 198);
    w.addProp('mistBank', 770, 240);
    w.addProp('mistBank', 900, 198);
    w.addProp('mistBank', 1010, 266);
    w.addProp('flowerBed', 824, 178);
    w.addProp('flowerBed', 904, 178);
    w.addProp('bench', 700, 288);
    w.addProp('lampPost', 562, 178);

    // ---------------- DU • TSC & Ramna Park (south-west)
    w.addProp('duGate', 176, 384);
    w.addProp('chaStall', 120, 464);
    w.addProp('streetCart', 240, 458);
    w.addProp('fountain', 176, 548);
    w.addProp('tree', 52, 446);
    w.addProp('tree', 310, 436);
    w.addProp('treeBig', 452, 430);
    w.addProp('flowerBed', 92, 566);
    w.addProp('flowerBed', 262, 566);
    w.addProp('lampPost', 56, 530);
    w.addProp('lampPost', 300, 530);
    w.addProp('bench', 400, 560);

    // ---------------- Hatirjhil (south-east)
    for (let x = 560; x < 1100; x += 32) {
      if (x + 16 > PIER_X - 30 && x - 16 < PIER_X + 30) continue; // the pier opening
      w.addProp('railing', x, 424);
    }
    w.addProp('pierDeck', PIER_X, PIER_END);
    w.addProp('pier', PIER_X, PIER_END);
    w.addProp('boatDhaka', 624, 520);
    w.addProp('boatDhaka', 660, 574);
    w.addProp('boatDhaka', 1040, 548);
    // the lit bridge across the far side of the lake
    w.addProp('bridge', 930, 600);
    for (const [x, y] of [[580, 396], [960, 392], [1100, 380]] as const) w.addProp('treeMist', x, y);
    w.addProp('lampPost', 610, 410);
    w.addProp('lampPost', 910, 410);
    w.addProp('portal', 1050, 400);

    // ---------------- name boards
    for (const [z, x, y] of [
      [ZONES.uap, 70, 262],
      [ZONES.zia, 604, 268],
      [ZONES.tsc, 64, 420],
      [ZONES.hatirjhil, 640, 408],
    ] as const) {
      w.addProp('zoneSign', x, y);
      const text = z.name.toUpperCase();
      const p = new Pix(textWidth(text), 5);
      drawText(p, 0, 0, text, '#fff3d6');
      this.boards.push({ x: x - p.w / 2, y: y - 37, w: p.w + 8, canvas: p.canvas });
    }

    // ---------------- people
    this.player = new Entity('mithi', 'saree');
    this.player.x = 170;
    this.player.y = 172;
    this.player.dir = 'up';
    this.dip = new Entity('dip', 'campus');
    this.dip.x = 150;
    this.dip.y = 178;
    this.dip.dir = 'up';
    this.attachCompanion(this.dip, 20);
    this.setFollow(true);

    const chaWala = new Entity('chaWala', 'chaWala');
    chaWala.x = 158;
    chaWala.y = 468;
    chaWala.dir = 'down';
    const guest = new Entity('guestC', 'guestC');
    guest.x = 262;
    guest.y = 474;
    guest.dir = 'left';
    const uncle = new Entity('guestB', 'guestB');
    uncle.x = 708;
    uncle.y = 292;
    uncle.dir = 'down';
    this.npcs.push(chaWala, guest, uncle);
    for (const n of this.npcs) w.addSolid({ x: n.x - 5, y: n.y - 4, w: 10, h: 8 });

    this.dustColor = 'rgba(214, 226, 236, 0.5)';
    this.ambient = { tint: 'rgba(30, 26, 80, 0.42)', bloom: 0.8 };
    this.vignette = 0.55;

    // ---------------- hotspots
    for (const m of MEMORIES) {
      this.hotspots.push({
        id: m.id,
        x: m.x,
        y: m.y,
        r: 30,
        prompt: m.prompt,
        marker: true,
        heart: m.id === 'dhaka',
        enabled: false,
        onInteract: () => this.memory(m.id),
      });
    }
    this.hotspots.push({
      id: 'portal',
      x: 1050,
      y: 406,
      r: 26,
      prompt: 'Step through the light',
      marker: true,
      enabled: false,
      onInteract: () => this.toWedding(),
    });
  }

  enter(): void {
    super.enter();
    this.state = 'intro';
    this.found = 0;
    this.queue = [];
    this.controls = false;
    this.player.setOutfit('saree');
    this.dip.setOutfit('campus');
    for (const h of this.hotspots) h.enabled = false;
    ui.reset({ screen: 'play', banner: CHAPTERS[3].banner, objective: null, tracker: 'Memories: 0/4' });
    audio.playMusic('ch3');
    this.after(0.9, () =>
      this.intro(
        'Same University, Same Chaos',
        'CSE at UAP. Sarees, hoodies, chai, and the red-brick evenings that never felt long enough.',
        () => {
          this.state = 'explore';
          this.controls = true;
          this.goal('uap', `Find your first memory at ${MEMORIES[0].place}`);
        },
      ),
    );
  }

  private tracker(): void {
    ui.set({ tracker: `Memories: ${this.found}/4` });
  }

  private memory(id: string): void {
    const m = MEMORIES.find((x) => x.id === id)!;
    this.state = 'talk';
    this.controls = false;
    for (const h of this.hotspots) h.enabled = false;
    ui.set({ objective: null });
    // dress for the day the memory happened
    this.player.setOutfit(m.outfit);
    this.player.faceToward(this.dip.x, this.dip.y);
    this.dip.faceToward(this.player.x, this.player.y);
    const lines = m.say.map(([who, text, expr]) =>
      this.line(who, who === 'mithi' ? m.outfit : 'campus', who === 'mithi' ? 'Mithi' : 'Dip', text, expr),
    );
    this.sc.say(lines, () => {
      this.state = 'photo';
      audio.sfx('unlock');
      this.hearts(m.x, m.y - 30, 5);
      this.after(0.5, () => {
        this.found++;
        this.tracker();
        const next = MEMORIES[this.found];
        const done = () => {
          if (next) {
            this.state = 'explore';
            this.controls = true;
            this.goal(next.id, `Next memory: ${next.place}`);
          } else {
            this.state = 'toPortal';
            this.controls = true;
            this.goal('portal', 'Walk to the glowing arch by the lake');
          }
        };
        if (m.photo) this.reveal(m.photo, done);
        else done();
      });
    });
  }

  private toWedding(): void {
    this.state = 'end';
    this.controls = false;
    for (const h of this.hotspots) h.enabled = false;
    ui.set({ objective: null, tracker: null });
    audio.sfx('chime');
    this.sparkles(1050, 372, 12, 50);
    this.after(0.9, () =>
      this.sc.say(
        [
          this.line('dip', 'campus', 'Dip', 'Mithi... we’ve come a long way from that missed call.', 'smile'),
          this.line('dip', 'campus', 'Dip', 'There’s one more place I want to take you. Close your eyes.', 'love'),
        ],
        () =>
          this.sc.showCard(
            {
              title: 'To be continued…',
              text: 'One more place. One more night.\n\nChapter 4 — Ramna Kali Mandir • January 23, 2026',
              button: 'Continue',
            },
            () => this.sc.goto('ch4a'),
          ),
      ),
    );
  }

  // ---------------- frame

  protected override ambientTick(dt: number): void {
    this.fireflies(dt);
    // fog drifts across Zia Udyan
    if (Math.random() < dt * 0.9) {
      this.particles.spawn({
        x: ZONES.zia.x + Math.random() * ZONES.zia.w,
        y: ZONES.zia.y + 150 + Math.random() * 130,
        kind: 'dot',
        vx: 6 + Math.random() * 6,
        vy: 0,
        life: 5,
        size: 2,
        color: 'rgba(235,242,240,0.5)',
        sway: 3,
        soft: true,
      });
    }
    // steam off the cha stall
    if (Math.random() < dt * 2.5) {
      this.particles.spawn({
        x: 104 + Math.random() * 10,
        y: 438,
        kind: 'smoke',
        vx: 2,
        vy: -9,
        life: 1.4,
        sway: 2,
        soft: true,
      });
    }
    if (this.state === 'toPortal' && Math.random() < dt * 4) this.sparkles(1050, 376, 1, 26);
  }

  protected override groundOverlay(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    // the lamps along the promenade and the bridge shimmer on the lake
    this.shimmer(ctx, cx, cy, { x: HALF * T, y: PIER_TOP + 4, w: (COLS - HALF) * T, h: (ROWS - 26) * T - 4 }, this.sc.time, true);
  }

  protected override extraDrawables(cx: number, cy: number): Drawable[] {
    // wooden name board on top of every zone signpost
    return this.boards.map((b) => ({
      y: b.y + 9,
      draw: (ctx) => {
        const x = Math.round(b.x - cx);
        const y = Math.round(b.y - cy);
        if (x > this.sc.viewW || x + b.w < 0 || y > this.sc.viewH || y + 11 < 0) return;
        ctx.fillStyle = '#231a2e';
        ctx.fillRect(x - 1, y - 1, b.w + 2, 13);
        ctx.fillStyle = '#8a5a3a';
        ctx.fillRect(x, y, b.w, 11);
        ctx.fillStyle = '#a06c46';
        ctx.fillRect(x, y, b.w, 2);
        ctx.drawImage(b.canvas, x + 4, y + 3);
      },
    }));
  }
}
