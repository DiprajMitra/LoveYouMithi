/** Chapter 4A — Ramna Kali Mandir, January 23, 2026. The wedding. */
import type { SceneContext } from '../core/game';
import { TopDown } from './topdown';
import { World } from '../core/world';
import { Entity } from '../core/entity';
import { ui } from '../core/ui';
import { audio } from '../audio';
import { CHAPTERS } from '../../config';
import type { CharId } from '../core/types';
import '../props/all';

const COLS = 36;
const ROWS = 24;

/** s stone courtyard · g grass */
const MAP = Array.from({ length: ROWS }, (_, row) => (row >= 5 && row < 22 ? 's' : 'g').repeat(COLS));

/** The mandap stands just in front of the temple. */
const MANDAP_X = 288;
const MANDAP_Y = 250;
const ALTAR_X = MANDAP_X;
const ALTAR_Y = MANDAP_Y - 14;
/** How far the camera pans up to show the temple. */
const PAN_VOWS = -8;
const PAN_TEMPLE = -88;

type Guest = { id: CharId; outfit: string; name: string; x: number; y: number; dir: 'left' | 'right' };

/** Where the rows of diyas stand, for the ember particles. */
const DIYA_ROWS: Array<[number, number]> = [];

const FAMILY: Guest[] = [
  { id: 'father', outfit: 'father', name: 'Dip’s Baba', x: 200, y: 232, dir: 'right' },
  { id: 'mother', outfit: 'mother', name: 'Dip’s Ma', x: 200, y: 258, dir: 'right' },
  { id: 'fatherB', outfit: 'fatherB', name: 'Mithi’s Baba', x: 376, y: 232, dir: 'left' },
  { id: 'motherB', outfit: 'motherB', name: 'Mithi’s Ma', x: 376, y: 258, dir: 'left' },
];

type State = 'intro' | 'walk' | 'vows' | 'shower' | 'photo' | 'end';

export class Chapter4AScene extends TopDown {
  readonly id = 'ch4a';
  readonly music = 'ch4' as const;
  private state: State = 'intro';
  private dip!: Entity;
  private family: Entity[] = [];
  private showerT = 0;

  constructor(sc: SceneContext) {
    super(sc);
    this.world = new World(MAP, { g: { tile: 'grass' }, s: { tile: 'stone' } });
    const w = this.world;

    // --- the temple at the top of the courtyard
    w.addProp('temple', 288, 150);

    // --- the mandap in front of it, ringed with diyas and flowers
    w.addProp('mandap', MANDAP_X, MANDAP_Y);
    for (const x of [MANDAP_X - 110, MANDAP_X - 80, MANDAP_X + 80, MANDAP_X + 110]) w.addProp('diyaRow', x, MANDAP_Y + 34);
    DIYA_ROWS.push([MANDAP_X - 110, MANDAP_Y + 34], [MANDAP_X - 80, MANDAP_Y + 34], [MANDAP_X + 80, MANDAP_Y + 34], [MANDAP_X + 110, MANDAP_Y + 34]);
    for (const x of [MANDAP_X - 112, MANDAP_X + 112]) {
      w.addProp('flowerPot', x, MANDAP_Y - 24);
      w.addProp('flowerPot', x, MANDAP_Y + 12);
    }
    for (const [x, y] of [[288, 160], [288, 322], [196, 352], [380, 352]] as const) {
      w.addProp('diyaRow', x, y);
      DIYA_ROWS.push([x, y]);
    }

    // --- trees and lights around the edge
    for (const [x, y] of [[40, 150], [536, 150], [30, 250], [546, 250], [60, 352], [516, 352]] as const) {
      w.addProp('tree', x, y);
    }
    for (const [x, y] of [[70, 130], [506, 130], [20, 200], [556, 200]] as const) w.addProp('treePink', x, y);
    for (const x of [72, 168, 408, 504]) w.addProp('pole', x, 300);
    w.addProp('lightsLong', 120, 268);
    w.addProp('lightsLong', 456, 268);

    // --- the two of them, already dressed for the wedding
    this.player = new Entity('mithi', 'bride');
    this.player.x = 288;
    this.player.y = 322;
    this.player.dir = 'up';
    this.dip = new Entity('dip', 'groom');
    this.dip.x = 276;
    this.dip.y = 330;
    this.dip.dir = 'up';
    this.attachCompanion(this.dip, 18);
    this.setFollow(true);

    for (const f of FAMILY) {
      const e = new Entity(f.id, f.outfit);
      e.x = f.x;
      e.y = f.y;
      e.dir = f.dir;
      this.family.push(e);
      this.npcs.push(e);
      w.addSolid({ x: e.x - 5, y: e.y - 4, w: 10, h: 8 });
    }
    // a few guests at the back
    const guests: Array<[CharId, string, number, number]> = [
      ['guestA', 'guestA', 212, 318],
      ['guestB', 'guestB', 364, 318],
      ['guestC', 'guestC', 176, 334],
      ['vendor', 'vendor', 400, 334],
    ];
    for (const [id, outfit, x, y] of guests) {
      const e = new Entity(id, outfit);
      e.x = x;
      e.y = y;
      e.dir = x < MANDAP_X ? 'right' : 'left';
      this.npcs.push(e);
      w.addSolid({ x: e.x - 5, y: e.y - 4, w: 10, h: 8 });
    }

    this.dustColor = 'rgba(255, 214, 170, 0.5)';
    this.ambient = { tint: 'rgba(24, 10, 44, 0.5)', bloom: 1 };
    this.vignette = 0.6;

    this.hotspots.push({
      id: 'mandap',
      x: ALTAR_X,
      y: ALTAR_Y + 12,
      r: 34,
      prompt: 'Take your places',
      marker: true,
      heart: true,
      enabled: false,
      onInteract: () => this.vows(),
    });
  }

  enter(): void {
    super.enter();
    this.state = 'intro';
    this.queue = [];
    this.controls = false;
    this.showerT = 0;
    this.player.setOutfit('bride');
    this.dip.setOutfit('groom');
    for (const h of this.hotspots) h.enabled = false;
    ui.reset({ screen: 'play', banner: CHAPTERS[4].banner, objective: null, tracker: null });
    audio.playMusic('ch4');
    // both families light up when the two of them walk in
    for (const f of this.family) f.setEmote('heart', 2.6);
    this.after(0.9, () =>
      this.intro(
        'Ramna Kali Mandir',
        'Saraswati Puja night. Just your parents, the temple bells, and a promise for forever.',
        () => {
          this.state = 'walk';
          this.controls = true;
          this.goal('mandap', 'Walk to the mandap');
        },
      ),
    );
  }

  private vows(): void {
    this.state = 'vows';
    this.controls = false;
    for (const h of this.hotspots) h.enabled = false;
    ui.set({ objective: null });
    this.setFollow(false);
    // stand side by side under the canopy, on the two cushions, facing the fire
    this.player.x = ALTAR_X - 22;
    this.player.y = ALTAR_Y;
    this.player.dir = 'up';
    this.dip.x = ALTAR_X + 22;
    this.dip.y = ALTAR_Y;
    this.dip.dir = 'up';
    audio.sfx('chime');
    this.after(0.6, () => {
      this.petalShower(MANDAP_X - 70, MANDAP_Y - 90, 140, 100, 40);
      audio.sfx('firework');
    });
    this.after(1.6, () =>
      this.sc.say(
        [
          this.line('father', 'father', 'Dip’s Baba', 'Mithi beta, welcome to the family. We watched him grow up from that first phone call—tonight he became a man.', 'happy'),
          this.line('motherB', 'motherB', 'Mithi’s Ma', 'Dip, take care of our daughter. And feed her properly—she forgets to eat when she’s drawing.', 'smile'),
          this.line('dip', 'groom', 'Dip', 'I promise. Every single day.', 'love'),
          this.line('mithi', 'bride', 'Mithi', 'I promise too. Even when you steal my fries.', 'happy'),
          this.line('mother', 'mother', 'Dip’s Ma', 'Now come here, both of you. Let me look at you together.', 'happy'),
        ],
        () => {
          this.state = 'shower';
          this.showerT = 4.5;
          this.player.dir = 'down';
          this.dip.dir = 'down';
          for (const f of this.family) f.setEmote('heart', 4);
          for (const n of this.npcs) n.setEmote('heartSmall', 4);
        },
      ),
    );
  }

  /** Frame the mandap for the vows, then tilt up to the temple. */
  private frame(): void {
    this.camera.offY = this.state === 'vows' ? PAN_VOWS : PAN_TEMPLE;
  }

  override update(dt: number): void {
    this.frame();
    super.update(dt);
  }

  protected override ambientTick(dt: number): void {
    // the cutscene keeps the camera moving while a dialogue box is open
    if (this.state !== 'walk' && this.state !== 'intro') {
      this.frame();
      this.camera.follow(this.player.x, this.player.y, this.sc.viewW, this.sc.viewH, this.world.width, this.world.height, dt);
      this.camera.update();
    }
    this.fireflies(dt);
    // sparks drift up from the diyas around the mandap and the courtyard
    if (Math.random() < dt * 7) {
      const row = DIYA_ROWS[Math.floor(Math.random() * DIYA_ROWS.length)];
      this.particles.spawn({
        x: row[0] + Math.random() * 40 - 20,
        y: row[1] - 6,
        kind: 'spark',
        vx: (Math.random() - 0.5) * 6,
        vy: -10 - Math.random() * 10,
        life: 1 + Math.random(),
        size: 1,
        color: Math.random() < 0.5 ? '#ffd86b' : '#ff9d3c',
        sway: 2,
        glow: true,
        soft: true,
      });
    }
    if (this.state === 'shower') {
      this.showerT -= dt;
      if (Math.random() < dt * 22) this.petalShower(MANDAP_X - 70, MANDAP_Y - 90, 140, 100, 1);
      if (Math.random() < dt * 3) this.hearts(MANDAP_X + (Math.random() - 0.5) * 60, MANDAP_Y - 30, 1);
      if (this.showerT <= 0) {
        this.state = 'photo';
        audio.sfx('unlock');
        this.reveal('wedding', () => {
          this.state = 'end';
          this.sc.showCard(
            {
              title: 'Mrs. & Mr. Dip',
              text: 'The temple bells are still ringing. Everyone you love is here.\n\nOne last stop: home.',
              button: 'Go home',
            },
            () => this.sc.goto('ch4b'),
          );
        });
      }
    }
  }
}
