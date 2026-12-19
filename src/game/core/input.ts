/**
 * Unified input: keyboard (WASD / arrows + Space/Enter/E), Gamepad API
 * (XInput layout) and on-screen touch controls. Scenes read `axis()` for
 * movement and `consume('action')` for interact / advance.
 */
export type ActionName = 'action' | 'mute' | 'menu' | 'back';

const KEY_ACTIONS: Record<string, ActionName> = {
  Space: 'action',
  Enter: 'action',
  KeyE: 'action',
  KeyM: 'mute',
  Escape: 'menu',
};

const KEY_DIRS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};

/** 4-way edge presses, for menus. */
export type DirName = 'up' | 'down' | 'left' | 'right';

function dirName(x: number, y: number): DirName {
  if (x < 0) return 'left';
  if (x > 0) return 'right';
  return y < 0 ? 'up' : 'down';
}

export interface TouchState {
  x: number;
  y: number;
  active: boolean;
}

export class Input {
  private keys = new Set<string>();
  private pressed = new Set<ActionName>();
  private dirsPressed = new Set<DirName>();
  private padDirsHeld = new Set<DirName>();
  private padDirsPrev = new Set<DirName>();
  private touchDir: DirName | null = null;
  private padPrev: boolean[] = [];
  private padDir = { x: 0, y: 0 };
  private touchVec = { x: 0, y: 0 };
  private dpad: TouchState = { x: 0, y: 0, active: false };
  private dpadId = -1;
  private anyKeyHandlers: Array<() => void> = [];
  private lastDevice: 'keyboard' | 'gamepad' | 'touch' = 'keyboard';
  /** true once any input has been seen (used to unlock audio) */
  interacted = false;
  /** a finger has touched the screen (or the device has no fine pointer) */
  touchSeen = false;

  constructor() {
    this.touchSeen = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    window.addEventListener('pointerdown', this.onPointer, { passive: true });
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    window.removeEventListener('pointerdown', this.onPointer);
  }

  onFirstGesture(cb: () => void): void {
    this.anyKeyHandlers.push(cb);
  }

  private fireGesture(): void {
    if (this.interacted) return;
    this.interacted = true;
    for (const cb of this.anyKeyHandlers) cb();
    this.anyKeyHandlers.length = 0;
  }

  private onPointer = (e: PointerEvent): void => {
    this.fireGesture();
    if (e.pointerType === 'touch') {
      this.lastDevice = 'touch';
      this.touchSeen = true;
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    this.fireGesture();
    this.lastDevice = 'keyboard';
    const dir = KEY_DIRS[e.code];
    const act = KEY_ACTIONS[e.code];
    if (dir || act) e.preventDefault();
    if (dir) this.keys.add(e.code);
    if (act && !e.repeat) this.pressed.add(act);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onBlur = (): void => {
    this.keys.clear();
  };

  // ---- touch controls (wired by the React D-pad component)

  /** Centre of the D-pad element, in client pixels. */
  setDpadCenter(x: number, y: number): void {
    this.dpad.x = x;
    this.dpad.y = y;
  }

  dpadDown(id: number): void {
    this.dpadId = id;
    this.dpad.active = true;
    this.lastDevice = 'touch';
  }

  dpadMove(id: number, x: number, y: number): void {
    if (id !== this.dpadId) return;
    const dx = x - this.dpad.x;
    const dy = y - this.dpad.y;
    const len = Math.hypot(dx, dy);
    const dead = 10;
    if (len < dead) {
      this.touchVec.x = 0;
      this.touchVec.y = 0;
      this.touchDir = null;
      return;
    }
    // snap to 8 directions
    const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
    const ang = a * (Math.PI / 4);
    this.touchVec.x = Math.round(Math.cos(ang));
    this.touchVec.y = Math.round(Math.sin(ang));
    const d = dirName(this.touchVec.x, this.touchVec.y);
    // a fresh flick: fire once when the snapped direction changes
    if (d !== this.touchDir) this.dirsPressed.add(d);
    this.touchDir = d;
  }

  dpadUp(id: number): void {
    if (id !== this.dpadId) return;
    this.dpadId = -1;
    this.dpad.active = false;
    this.touchVec.x = 0;
    this.touchVec.y = 0;
    this.touchDir = null;
  }

  press(name: ActionName): void {
    this.pressed.add(name);
  }

  // ---- gamepad

  private pollGamepad(): void {
    this.padDir.x = 0;
    this.padDir.y = 0;
    this.padDirsHeld.clear();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let pad: Gamepad | null = null;
    for (const p of pads) if (p && p.connected) pad = p;
    if (!pad) return;
    let x = pad.axes[0] ?? 0;
    let y = pad.axes[1] ?? 0;
    const b = (i: number) => !!pad.buttons[i]?.pressed;
    if (b(12)) y = -1;
    if (b(13)) y = 1;
    if (b(14)) x = -1;
    if (b(15)) x = 1;
    const dead = 0.3;
    if (Math.abs(x) < dead) x = 0;
    if (Math.abs(y) < dead) y = 0;
    this.padDir.x = x;
    this.padDir.y = y;
    if (x < 0 || b(14)) this.padDirsHeld.add('left');
    if (x > 0 || b(15)) this.padDirsHeld.add('right');
    if (y < 0 || b(12)) this.padDirsHeld.add('up');
    if (y > 0 || b(13)) this.padDirsHeld.add('down');
    for (const d of this.padDirsHeld) if (!this.padDirsPrev.has(d)) this.dirsPressed.add(d);
    this.padDirsPrev = new Set(this.padDirsHeld);
    const now = [b(0), b(1), b(2), b(3), b(9), b(8), b(4), b(5), b(6), b(7)];
    const prev = this.padPrev;
    const edge = (i: number) => now[i] && !prev[i];
    if (edge(0) || edge(1)) this.pressed.add('action');
    if (edge(9)) this.pressed.add('menu');
    if (edge(8)) this.pressed.add('back');
    if (now.some(Boolean) || x !== 0 || y !== 0) {
      this.lastDevice = 'gamepad';
      this.fireGesture();
    }
    this.padPrev = now;
  }

  /** Call once per frame. */
  poll(): void {
    this.pollGamepad();
  }

  /** Normalised movement vector (length <= 1). */
  axis(): { x: number; y: number } {
    let x = 0;
    let y = 0;
    for (const code of this.keys) {
      const d = KEY_DIRS[code];
      if (d) {
        x += d[0];
        y += d[1];
      }
    }
    if (x === 0 && y === 0) {
      x = this.padDir.x || this.touchVec.x;
      y = this.padDir.y || this.touchVec.y;
    }
    x = Math.max(-1, Math.min(1, x));
    y = Math.max(-1, Math.min(1, y));
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  /** True once per press. */
  consume(name: ActionName): boolean {
    if (this.pressed.has(name)) {
      this.pressed.delete(name);
      return true;
    }
    return false;
  }

  /** True once per direction press (for menus). */
  consumeDir(name: DirName): boolean {
    if (this.dirsPressed.has(name)) {
      this.dirsPressed.delete(name);
      return true;
    }
    return false;
  }

  clear(): void {
    this.pressed.clear();
    this.dirsPressed.clear();
  }

  get device(): 'keyboard' | 'gamepad' | 'touch' {
    return this.lastDevice;
  }

  get isTouchDevice(): boolean {
    return this.touchSeen;
  }
}
