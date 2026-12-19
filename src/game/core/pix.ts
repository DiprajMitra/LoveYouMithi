/**
 * Tiny pixel-art drawing helper. Every sprite/tile in the game is drawn into
 * one of these offscreen canvases at 1:1 pixel scale, then blitted with
 * smoothing disabled.
 */
export class Pix {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly w: number;
  readonly h: number;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2d context unavailable');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
  }

  px(x: number, y: number, color: string): this {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x | 0, y | 0, 1, 1);
    return this;
  }

  rect(x: number, y: number, w: number, h: number, color: string): this {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
    return this;
  }

  /** Horizontal run of pixels starting at x. */
  hline(x: number, y: number, len: number, color: string): this {
    return this.rect(x, y, len, 1, color);
  }

  vline(x: number, y: number, len: number, color: string): this {
    return this.rect(x, y, 1, len, color);
  }

  /** Filled ellipse-ish blob (pixel disc) centred on cx,cy. */
  disc(cx: number, cy: number, rx: number, ry: number, color: string): this {
    for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) {
      for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        const nx = x / rx;
        const ny = y / ry;
        if (nx * nx + ny * ny <= 1) this.px(cx + x, cy + y, color);
      }
    }
    return this;
  }

  /**
   * Draw string art. Each char maps to a palette entry; '.' and ' ' are
   * transparent. Rows may be shorter than each other.
   */
  art(x: number, y: number, rows: readonly string[], pal: Readonly<Record<string, string>>): this {
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j];
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '.' || ch === ' ') continue;
        const c = pal[ch];
        if (c) this.px(x + i, y + j, c);
      }
    }
    return this;
  }

  /** True when the pixel at x,y is fully transparent. */
  empty(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return true;
    return this.ctx.getImageData(x, y, 1, 1).data[3] === 0;
  }

  /** Trace a 1px outline around the opaque silhouette (4-neighbour), down to maxY. */
  outline(color: string, maxY = this.h - 1): this {
    const src = this.ctx.getImageData(0, 0, this.w, this.h);
    const d = src.data;
    const at = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
      return d[(y * this.w + x) * 4 + 3] > 0;
    };
    const hits: Array<[number, number]> = [];
    for (let y = 0; y <= maxY && y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (at(x, y)) continue;
        if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) hits.push([x, y]);
      }
    }
    for (const [x, y] of hits) this.px(x, y, color);
    return this;
  }

  /** Copy another Pix in at x,y (source-over, no smoothing). */
  blit(src: Pix, x: number, y: number): this {
    this.ctx.drawImage(src.canvas, x | 0, y | 0);
    return this;
  }

  /** Source-over draw of another Pix with global alpha. */
  blitAlpha(src: Pix, x: number, y: number, alpha: number): this {
    const prev = this.ctx.globalAlpha;
    this.ctx.globalAlpha = alpha;
    this.ctx.drawImage(src.canvas, x | 0, y | 0);
    this.ctx.globalAlpha = prev;
    return this;
  }

  clone(): Pix {
    const p = new Pix(this.w, this.h);
    p.ctx.drawImage(this.canvas, 0, 0);
    return p;
  }

  flipX(): Pix {
    const p = new Pix(this.w, this.h);
    p.ctx.translate(this.w, 0);
    p.ctx.scale(-1, 1);
    p.ctx.drawImage(this.canvas, 0, 0);
    return p;
  }

  /** Paint every opaque pixel with a flat colour (silhouettes, shadows). */
  silhouette(color: string, alpha = 1): Pix {
    const p = this.clone();
    p.ctx.globalCompositeOperation = 'source-in';
    p.ctx.globalAlpha = alpha;
    p.ctx.fillStyle = color;
    p.ctx.fillRect(0, 0, p.w, p.h);
    return p;
  }

  /** Dither a vertical gradient of `color` over the whole canvas (0..1 alpha per row band). */
  shadeRows(y0: number, y1: number, color: string, alpha: number): this {
    const prev = this.ctx.globalAlpha;
    this.ctx.globalAlpha = alpha;
    this.rect(0, y0, this.w, y1 - y0, color);
    this.ctx.globalAlpha = prev;
    return this;
  }
}

/** Deterministic pseudo-random generator (mulberry32) so art is stable across runs. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable integer hash of two coords -> 0..1. */
export function hash2(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
