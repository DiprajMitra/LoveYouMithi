/**
 * Large multi-tile props (stalls, trees, lights...). Every prop is drawn
 * procedurally into an offscreen canvas; the anchor is the bottom-centre of
 * the sprite so props sort with characters by their base line.
 */
import { Pix } from '../core/pix';

export interface PropLight {
  /** position relative to the prop's top-left */
  x: number;
  y: number;
  r: number;
  color: string;
  /** 0 = steady, 1 = candle flicker */
  flicker?: number;
}

export interface PropDef {
  w: number;
  h: number;
  /** number of animation frames (default 1) */
  frames?: number;
  /** seconds per frame */
  interval?: number;
  draw: (p: Pix, frame: number) => void;
  /** collision boxes in sprite pixels (top-left origin) */
  solid?: Array<{ x: number; y: number; w: number; h: number }>;
  lights?: PropLight[];
  /** render the prop above characters standing "behind" it */
  overlay?: boolean;
  /** flat decoration: drawn on the ground, under every character */
  ground?: boolean;
}

export interface Prop {
  def: PropDef;
  frames: HTMLCanvasElement[];
}

const defs = new Map<string, PropDef>();
const cache = new Map<string, Prop>();

export function defineProp(name: string, def: PropDef): void {
  defs.set(name, def);
}

export function getProp(name: string): Prop {
  let prop = cache.get(name);
  if (!prop) {
    const def = defs.get(name);
    if (!def) throw new Error(`unknown prop ${name}`);
    const n = def.frames ?? 1;
    const frames: HTMLCanvasElement[] = [];
    for (let i = 0; i < n; i++) {
      const p = new Pix(def.w, def.h);
      def.draw(p, i);
      frames.push(p.canvas);
    }
    prop = { def, frames };
    cache.set(name, prop);
  }
  return prop;
}

export function hasProp(name: string): boolean {
  return defs.has(name);
}

export function propNames(): string[] {
  return [...defs.keys()];
}
