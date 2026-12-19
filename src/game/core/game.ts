/** Scene interface + the Game shell: fixed-timestep loop, canvas, scene swaps. */
import { Input } from './input';
import { ui } from './ui';
import type { PhotoDef } from '../../config';
import type { CardState, DialogueLine } from './ui';
import type { MusicId } from '../audio';

export interface SceneContext {
  /** current view size in game pixels (changes on resize) */
  viewW: number;
  viewH: number;
  readonly input: Input;
  /** seconds since the game started */
  time: number;
  /** start a scene transition (fade out → swap → fade in) */
  goto(id: string): void;
  /** present a dialogue box; onDone runs after the last line is dismissed */
  say(lines: DialogueLine[], onDone?: () => void): void;
  showPhoto(photo: PhotoDef, onClose?: () => void): void;
  showCard(card: CardState, onClose?: () => void): void;
  /** two-option (or n-option) dialog; onPick receives the chosen index */
  showChoice(choice: { title: string; icon?: string; options: string[] }, onPick: (index: number) => void): void;
  /** the final birthday letter */
  showLetter(onClose?: () => void): void;
}

export interface Scene {
  id: string;
  /** track to start when audio unlocks mid-scene */
  music?: MusicId;
  enter(): void;
  exit?(): void;
  /** always runs: ambient animation, particles, scripted timelines */
  tick(dt: number): void;
  /** runs only while no modal overlay is open: player input and logic */
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D): void;
}

const STEP = 1 / 60;

/**
 * Choose the integer pixel scale for a window. We aim for a view of roughly
 * 320x200 game pixels (so a 24x36 character is ~11% of the screen height) and
 * never go below MIN_W x MIN_H, which would hide the action.
 */
const TARGET_VIEW = 320 * 200;
const MIN_W = 160;
const MIN_H = 150;
const MAX_W = 480;
const MAX_H = 300;
/** Space kept below the canvas for the D-pad and A button on an upright phone. */
const TOUCH_RESERVE = 150;

function pickScale(vw: number, vh: number): number {
  let best = 1;
  let bestScore = Infinity;
  for (let s = 1; s <= 12; s++) {
    const w = Math.floor(vw / s);
    const h = Math.floor(vh / s);
    if (w < MIN_W || h < MIN_H) break;
    // how far the view size is from the target, ignoring anything above the caps
    const vw2 = Math.min(w, MAX_W);
    const vh2 = Math.min(h, MAX_H);
    const score = Math.abs(Math.log((vw2 * vh2) / TARGET_VIEW));
    if (score < bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}

export class Game {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly input = new Input();
  viewW = 320;
  viewH = 200;
  scale = 3;
  time = 0;
  muteHandler: (() => void) | null = null;

  private scenes = new Map<string, () => Scene>();
  private scene: Scene | null = null;
  private sceneId = '';
  private acc = 0;
  private last = 0;
  private raf = 0;
  private fade = 1;
  private fadeTarget = 1;
  private fadeSpeed = 1.6;
  private fadeCb: (() => void) | null = null;
  private dialogueCb: (() => void) | null = null;
  private photoCb: (() => void) | null = null;
  private cardCb: (() => void) | null = null;
  private choiceCb: ((index: number) => void) | null = null;
  private letterCb: (() => void) | null = null;
  private typeT = 0;
  private context: SceneContext;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas 2d unavailable');
    this.ctx = ctx;
    const input = this.input;
    this.context = {
      viewW: this.viewW,
      viewH: this.viewH,
      input,
      time: 0,
      goto: (id) => this.goto(id),
      say: (lines, cb) => this.say(lines, cb),
      showPhoto: (p, cb) => this.showPhoto(p, cb),
      showCard: (c, cb) => this.showCard(c, cb),
      showChoice: (c, cb) => this.showChoice(c, cb),
      showLetter: (cb) => this.showLetter(cb),
    };
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('orientationchange', this.resize);
  }

  register(id: string, make: () => Scene): void {
    this.scenes.set(id, make);
  }

  /** Size the canvas to an integer multiple that fits the window. */
  resize = (): void => {
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const upright = vh > vw * 1.15;
    const usableH = this.input.touchSeen && upright ? Math.max(MIN_H, vh - TOUCH_RESERVE) : vh;
    const s = pickScale(vw, usableH);
    const w = Math.min(MAX_W, Math.floor(vw / s));
    const h = Math.min(MAX_H, Math.floor(usableH / s));
    this.scale = s;
    this.viewW = w;
    this.viewH = h;
    this.canvas.width = w;
    this.canvas.height = h;
    this.canvas.style.width = `${w * s}px`;
    this.canvas.style.height = `${h * s}px`;
    this.ctx.imageSmoothingEnabled = false;
  };

  start(id: string): void {
    this.setScene(id);
    this.fade = 1;
    this.fadeTarget = 0;
    this.fadeSpeed = 1.2;
    ui.set({ fade: 1 });
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('orientationchange', this.resize);
    this.input.dispose();
  }

  get currentScene(): string {
    return this.sceneId;
  }

  /** the live scene instance (handy for debugging) */
  get activeScene(): Scene | null {
    return this.scene;
  }

  get sceneContext(): SceneContext {
    return this.context;
  }

  // ---- scenes

  private setScene(id: string): void {
    const make = this.scenes.get(id);
    if (!make) throw new Error(`unknown scene ${id}`);
    this.scene?.exit?.();
    this.scene = make();
    this.sceneId = id;
    this.scene.enter();
  }

  goto(id: string): void {
    if (this.fadeCb) return;
    this.fadeTarget = 1;
    this.fadeSpeed = 2.4;
    this.fadeCb = () => {
      this.setScene(id);
      this.fadeTarget = 0;
      this.fadeSpeed = 1.8;
    };
    // the screen may already be black (scene start, chained transitions)
    if (this.fade >= 1) this.runFadeCallback();
  }

  private runFadeCallback(): void {
    const cb = this.fadeCb;
    this.fadeCb = null;
    cb?.();
  }

  // ---- dialogue / modals

  say(lines: DialogueLine[], onDone?: () => void): void {
    this.dialogueCb = onDone ?? null;
    this.typeT = 0;
    ui.set({ dialogue: { lines, index: 0, shown: 0, done: false } });
  }

  showPhoto(photo: PhotoDef, onClose?: () => void): void {
    this.photoCb = onClose ?? null;
    ui.set({ photo });
  }

  showCard(card: CardState, onClose?: () => void): void {
    this.cardCb = onClose ?? null;
    ui.set({ card });
  }

  advanceDialogue(): void {
    const d = ui.get().dialogue;
    if (!d) return;
    const line = d.lines[d.index];
    if (!d.done) {
      ui.set({ dialogue: { ...d, shown: [...line.text].length, done: true } });
      return;
    }
    if (d.index + 1 < d.lines.length) {
      this.typeT = 0;
      ui.set({ dialogue: { ...d, index: d.index + 1, shown: 0, done: false } });
    } else {
      ui.set({ dialogue: null });
      const cb = this.dialogueCb;
      this.dialogueCb = null;
      cb?.();
    }
  }

  closePhoto(): void {
    ui.set({ photo: null });
    const cb = this.photoCb;
    this.photoCb = null;
    cb?.();
  }

  closeCard(): void {
    ui.set({ card: null });
    const cb = this.cardCb;
    this.cardCb = null;
    cb?.();
  }

  showChoice(choice: { title: string; icon?: string; options: string[] }, onPick: (index: number) => void): void {
    this.choiceCb = onPick;
    ui.set({ choice: { ...choice, index: 0 } });
  }

  /** Move the choice cursor, wrapping around. */
  moveChoice(delta: number): void {
    const c = ui.get().choice;
    if (!c) return;
    const n = c.options.length;
    ui.set({ choice: { ...c, index: (((c.index + delta) % n) + n) % n } });
  }

  /** Confirm the highlighted option. */
  pickChoice(index = ui.get().choice?.index ?? 0): void {
    const c = ui.get().choice;
    if (!c) return;
    const cb = this.choiceCb;
    this.choiceCb = null;
    ui.set({ choice: null });
    cb?.(index);
  }

  showLetter(onClose?: () => void): void {
    this.letterCb = onClose ?? null;
    ui.set({ letter: true });
  }

  closeLetter(): void {
    ui.set({ letter: false });
    const cb = this.letterCb;
    this.letterCb = null;
    cb?.();
  }

  // ---- loop

  private frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP && steps < 6) {
      this.fixedUpdate(STEP);
      this.acc -= STEP;
      steps++;
    }
    if (steps === 6) this.acc = 0;
    this.render();
  };

  private fixedUpdate(dt: number): void {
    this.time += dt;
    this.context.time = this.time;
    this.context.viewW = this.viewW;
    this.context.viewH = this.viewH;
    this.input.poll();
    if (ui.get().device !== this.input.device) ui.set({ device: this.input.device });
    if (ui.get().touch !== this.input.touchSeen) ui.set({ touch: this.input.touchSeen });

    // typewriter
    const d = ui.get().dialogue;
    if (d && !d.done) {
      const total = [...d.lines[d.index].text].length;
      this.typeT += dt * 40;
      const shown = Math.min(total, Math.floor(this.typeT));
      if (shown !== d.shown) ui.set({ dialogue: { ...d, shown, done: shown >= total } });
    }

    // modal shortcuts (a modal owns the action button)
    const s = ui.get();
    if (s.photo) {
      if (this.input.consume('action')) this.closePhoto();
      this.input.clear();
    } else if (s.card) {
      if (this.input.consume('action')) this.closeCard();
      this.input.clear();
    } else if (s.choice) {
      if (this.input.consumeDir('up') || this.input.consumeDir('left')) this.moveChoice(-1);
      if (this.input.consumeDir('down') || this.input.consumeDir('right')) this.moveChoice(1);
      if (this.input.consume('action')) this.pickChoice();
      this.input.clear();
    } else if (s.letter) {
      // the letter is only dismissed by its own buttons
      this.input.clear();
    } else if (s.dialogue) {
      if (this.input.consume('action')) this.advanceDialogue();
      this.input.clear();
    } else if (s.galleryOpen || s.chaptersOpen) {
      if (s.zoom && this.input.consume('action')) ui.set({ zoom: null });
      else if (this.input.consume('menu') || this.input.consume('back')) {
        ui.set({ galleryOpen: false, chaptersOpen: false, zoom: null });
      }
      this.input.clear();
    } else if (this.input.consume('menu')) {
      ui.set({ chaptersOpen: true, galleryOpen: false });
    } else if (this.input.consume('back')) {
      ui.set({ galleryOpen: true, chaptersOpen: false });
    } else if (this.input.consume('mute')) {
      this.muteHandler?.();
    }

    const blocked = ui.modal || ui.get().locked || this.fadeCb !== null;
    this.scene?.tick(dt);
    if (!blocked) this.scene?.update(dt);
    // presses are per-step edges: anything nobody consumed this step is stale
    this.input.clear();

    // fades
    if (this.fade !== this.fadeTarget) {
      const dir = Math.sign(this.fadeTarget - this.fade);
      this.fade = Math.max(0, Math.min(1, this.fade + dir * this.fadeSpeed * dt));
      ui.set({ fade: this.fade });
      if (this.fade === this.fadeTarget && this.fadeCb) this.runFadeCallback();
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0a0b1c';
    ctx.fillRect(0, 0, this.viewW, this.viewH);
    this.scene?.render(ctx);
  }
}
