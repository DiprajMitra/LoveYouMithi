/** Tiny observable store bridging the canvas game and the React overlays. */
import type { CharId, PortraitExpr } from './types';
import { PHOTOS, REQUIRE_PASSCODE, type PhotoDef } from '../../config';

export interface DialogueLine {
  who: CharId;
  outfit: string;
  name: string;
  text: string;
  expr?: PortraitExpr;
}

export interface DialogueState {
  lines: DialogueLine[];
  index: number;
  /** number of code points revealed in the current line */
  shown: number;
  done: boolean;
}

export interface PhoneMsg {
  from: 'dip' | 'mithi' | 'system';
  text: string;
  /** true while the message is still "being typed" */
  pending?: boolean;
}

export interface CardState {
  title: string;
  text: string;
  button?: string;
}

export interface ChoiceState {
  title: string;
  /** the ringing phone glyph / lead-in */
  icon?: string;
  options: string[];
  index: number;
}

export type Screen = 'lock' | 'title' | 'phone' | 'play';

export interface UIState {
  screen: Screen;
  banner: string | null;
  objective: string | null;
  prompt: string | null;
  dialogue: DialogueState | null;
  photo: PhotoDef | null;
  card: CardState | null;
  /** two-option (or n-option) dialog */
  choice: ChoiceState | null;
  /** the final birthday letter */
  letter: boolean;
  /** photo id shown large on top of the gallery */
  zoom: string | null;
  /** small counter shown in the HUD, e.g. "Memories: 2/4" */
  tracker: string | null;
  /** "now entering..." place name */
  toast: string | null;
  /** white camera flash, 0..1 */
  flash: number;
  /** 0 = clear, 1 = black */
  fade: number;
  unlocked: string[];
  galleryOpen: boolean;
  chaptersOpen: boolean;
  phone: { messages: PhoneMsg[]; prompt: string | null; typing: boolean } | null;
  touch: boolean;
  muted: boolean;
  /** passcode gate still closed */
  locked: boolean;
  /** last input device used (drives button labels) */
  device: 'keyboard' | 'gamepad' | 'touch';
}

const UNLOCK_KEY = 'mithi-dip-photos';

function loadUnlocked(): string[] {
  try {
    const raw = localStorage.getItem(UNLOCK_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

const initial: UIState = {
  screen: 'title',
  banner: null,
  objective: null,
  prompt: null,
  dialogue: null,
  photo: null,
  card: null,
  choice: null,
  letter: false,
  zoom: null,
  tracker: null,
  toast: null,
  flash: 0,
  fade: 1,
  unlocked: loadUnlocked(),
  galleryOpen: false,
  chaptersOpen: false,
  phone: null,
  touch: false,
  muted: false,
  locked: REQUIRE_PASSCODE,
  device: 'keyboard',
};

type Listener = () => void;

class UIStore {
  private state: UIState = initial;
  private listeners = new Set<Listener>();

  get = (): UIState => this.state;

  subscribe = (cb: Listener): (() => void) => {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  };

  set(patch: Partial<UIState>): void {
    let changed = false;
    for (const k of Object.keys(patch) as Array<keyof UIState>) {
      if (this.state[k] !== patch[k]) {
        changed = true;
        break;
      }
    }
    if (!changed) return;
    this.state = { ...this.state, ...patch };
    for (const cb of this.listeners) cb();
  }

  /** Replace the whole state (used when a new scene starts). */
  reset(keep: Partial<UIState> = {}): void {
    this.state = {
      ...initial,
      unlocked: this.state.unlocked,
      touch: this.state.touch,
      muted: this.state.muted,
      fade: this.state.fade,
      locked: this.state.locked,
      ...keep,
    };
    for (const cb of this.listeners) cb();
  }

  unlock(id: string): boolean {
    if (this.state.unlocked.includes(id)) return false;
    const unlocked = [...this.state.unlocked, id];
    try {
      localStorage.setItem(UNLOCK_KEY, JSON.stringify(unlocked));
    } catch {
      /* ignore */
    }
    this.set({ unlocked });
    return true;
  }

  /** Unlock every memory (the finale opens the whole gallery). */
  unlockAll(): void {
    const unlocked = PHOTOS.map((p) => p.id);
    try {
      localStorage.setItem(UNLOCK_KEY, JSON.stringify(unlocked));
    } catch {
      /* ignore */
    }
    this.set({ unlocked });
  }

  get modal(): boolean {
    const s = this.state;
    return !!(s.dialogue || s.photo || s.card || s.choice || s.letter || s.galleryOpen || s.chaptersOpen);
  }
}

export const ui = new UIStore();
