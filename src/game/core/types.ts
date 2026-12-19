import type { Dir } from './palette';

export interface Vec {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type MithiOutfit = 'mela' | 'beach' | 'campus' | 'saree' | 'bride' | 'home';
export type DipOutfit = 'mela' | 'beach' | 'campus' | 'groom' | 'home';
export type NpcOutfit = 'vendor' | 'guestA' | 'guestB' | 'guestC' | 'father' | 'mother' | 'fatherB' | 'motherB' | 'chaWala';
export type OutfitId = MithiOutfit | DipOutfit | NpcOutfit;

export type CharId = 'mithi' | 'dip' | 'vendor' | 'guestA' | 'guestB' | 'guestC' | 'father' | 'mother' | 'fatherB' | 'motherB' | 'chaWala';

export interface SpriteSet {
  /** dir -> [idle, walkA, walkB, blink] */
  frames: Record<Dir, HTMLCanvasElement[]>;
  /** top-left of the sprite relative to the entity's feet position. */
  ox: number;
  oy: number;
  /** collision half-width at the feet. */
  hw: number;
  /** collision half-height at the feet. */
  hh: number;
}

export type PortraitExpr = 'smile' | 'happy' | 'shy' | 'panic' | 'love' | 'neutral';
