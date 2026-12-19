/** Tile map + placed props + collision rectangles. */
import { hasTileAnim, tile, tileAnim, tileVariants, TILE } from '../tiles';
import { getProp, type Prop } from '../props';
import { hash2 } from './pix';
import type { Rect } from './types';

export interface TileInfo {
  /** tile name from tiles.ts, or a prop-like "p:" marker is not used here */
  tile: string;
  solid?: boolean;
  /** force a specific variant instead of hashing */
  variant?: number;
}

export interface PlacedProp {
  name: string;
  /** bottom-centre anchor in world pixels */
  x: number;
  y: number;
  prop: Prop;
  hidden: boolean;
}

export interface Light {
  x: number;
  y: number;
  r: number;
  color: string;
  /** 0..1 candle-style flicker */
  flicker: number;
}

export interface Drawable {
  y: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export interface Zone {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export class World {
  readonly cols: number;
  readonly rows: number;
  readonly width: number;
  readonly height: number;
  readonly props: PlacedProp[] = [];
  readonly solids: Rect[] = [];
  private ground: string[] = [];
  private variant: number[] = [];
  private solidTile: boolean[] = [];

  readonly defaultTile: string;
  readonly zones: Zone[] = [];

  constructor(map: readonly string[], legend: Readonly<Record<string, TileInfo>>, defaultTile = 'grass') {
    this.defaultTile = defaultTile;
    this.rows = map.length;
    this.cols = Math.max(...map.map((r) => r.length));
    this.width = this.cols * TILE;
    this.height = this.rows * TILE;
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const ch = map[y][x] ?? defaultTile;
        const info = legend[ch] ?? legend[defaultTile] ?? { tile: defaultTile };
        this.ground.push(info.tile);
        this.variant.push(info.variant ?? Math.floor(hash2(x, y) * tileVariants(info.tile)));
        this.solidTile.push(!!info.solid);
      }
    }
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.solidTile[y * this.cols + x]) {
          this.solids.push({ x: x * TILE, y: y * TILE, w: TILE, h: TILE });
        }
      }
    }
  }

  /** Place a prop with its bottom-centre at (x, y) world pixels. */
  addProp(name: string, x: number, y: number): PlacedProp {
    const prop = getProp(name);
    const placed: PlacedProp = { name, x, y, prop, hidden: false };
    this.props.push(placed);
    for (const s of prop.def.solid ?? []) {
      this.solids.push({ x: x - prop.def.w / 2 + s.x, y: y - prop.def.h + s.y, w: s.w, h: s.h });
    }
    return placed;
  }

  addSolid(r: Rect): void {
    this.solids.push(r);
  }

  /** Name a rectangular area (used for "now entering..." toasts). */
  addZone(z: Zone): void {
    this.zones.push(z);
  }

  zoneAt(x: number, y: number): string | null {
    for (const z of this.zones) {
      if (x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) return z.name;
    }
    return null;
  }

  collides(r: Rect): boolean {
    for (const s of this.solids) {
      if (r.x < s.x + s.w && r.x + r.w > s.x && r.y < s.y + s.h && r.y + r.h > s.y) return true;
    }
    return false;
  }

  tileAt(px: number, py: number): string {
    const cx = Math.floor(px / TILE);
    const cy = Math.floor(py / TILE);
    if (cx < 0 || cy < 0 || cx >= this.cols || cy >= this.rows) return this.defaultTile;
    return this.ground[cy * this.cols + cx];
  }

  /** World-space lights contributed by props. */
  lights(): Light[] {
    const out: Light[] = [];
    for (const p of this.props) {
      if (p.hidden) continue;
      for (const l of p.prop.def.lights ?? []) {
        out.push({
          x: p.x - p.prop.def.w / 2 + l.x,
          y: p.y - p.prop.def.h + l.y,
          r: l.r,
          color: l.color,
          flicker: l.flicker ?? 0.15,
        });
      }
    }
    return out;
  }

  drawGround(ctx: CanvasRenderingContext2D, camX: number, camY: number, viewW: number, viewH: number, time: number): void {
    const x0 = Math.max(0, Math.floor(camX / TILE));
    const y0 = Math.max(0, Math.floor(camY / TILE));
    const x1 = Math.min(this.cols - 1, Math.floor((camX + viewW) / TILE));
    const y1 = Math.min(this.rows - 1, Math.floor((camY + viewH) / TILE));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * this.cols + x;
        const name = this.ground[i];
        const dx = x * TILE - camX;
        const dy = y * TILE - camY;
        if (hasTileAnim(name)) {
          const a = tileAnim(name);
          ctx.drawImage(a.frames[Math.floor(time / a.interval) % a.frames.length], dx, dy);
        } else {
          ctx.drawImage(tile(name, this.variant[i]), dx, dy);
        }
      }
    }
  }

  /** All props + extra drawables, y-sorted. Overlay props draw last. */
  drawSorted(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    time: number,
    extra: readonly Drawable[],
  ): void {
    const list: Drawable[] = [];
    const overlays: Drawable[] = [];
    const ground: Drawable[] = [];
    for (const p of this.props) {
      if (p.hidden) continue;
      const { w, h } = p.prop.def;
      const left = p.x - w / 2;
      const top = p.y - h;
      if (left > camX + viewW || left + w < camX || top > camY + viewH || top + h < camY) continue;
      const frames = p.prop.frames;
      const interval = p.prop.def.interval ?? 0.3;
      const frame = frames[Math.floor(time / interval + hash2(p.x, p.y) * 3) % frames.length];
      const d: Drawable = {
        y: p.y,
        draw: (c) => c.drawImage(frame, Math.round(left - camX), Math.round(top - camY)),
      };
      if (p.prop.def.overlay) overlays.push(d);
      else if (p.prop.def.ground) ground.push(d);
      else list.push(d);
    }
    for (const d of ground) d.draw(ctx);
    for (const e of extra) list.push(e);
    list.sort((a, b) => a.y - b.y);
    for (const d of list) d.draw(ctx);
    for (const d of overlays) d.draw(ctx);
  }
}
