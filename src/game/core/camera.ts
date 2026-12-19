/** Soft-follow camera that clamps to the world bounds and snaps to pixels. */
export class Camera {
  x = 0;
  y = 0;
  /** where the camera wants to be (world px, top-left) */
  tx = 0;
  ty = 0;
  /** 0..1 — how tightly it tracks (lower = floatier) */
  stiffness = 0.12;
  /** when the view is bigger than the world, centre the world instead of pinning it top-left */
  center = false;
  /** extra offset (scene pans) */
  offX = 0;
  offY = 0;
  shake = 0;

  follow(x: number, y: number, viewW: number, viewH: number, worldW: number, worldH: number, dt: number): void {
    const fx = x - viewW / 2 + this.offX;
    const fy = y - viewH / 2 + this.offY;
    const k = 1 - Math.pow(1 - this.stiffness, dt * 60);
    this.tx += (fx - this.tx) * k;
    this.ty += (fy - this.ty) * k;
    this.clamp(viewW, viewH, worldW, worldH);
    this.shake = Math.max(0, this.shake - dt * 8);
  }

  /** Jump straight to the target. */
  snap(x: number, y: number, viewW: number, viewH: number, worldW: number, worldH: number): void {
    this.tx = x - viewW / 2 + this.offX;
    this.ty = y - viewH / 2 + this.offY;
    this.clamp(viewW, viewH, worldW, worldH);
    this.x = this.tx;
    this.y = this.ty;
  }

  private clamp(viewW: number, viewH: number, worldW: number, worldH: number): void {
    const maxX = Math.max(0, worldW - viewW);
    const maxY = Math.max(0, worldH - viewH);
    const minX = this.center ? Math.min(0, (worldW - viewW) / 2) : 0;
    const minY = this.center ? Math.min(0, (worldH - viewH) / 2) : 0;
    this.tx = Math.max(minX, Math.min(maxX, this.tx));
    this.ty = Math.max(minY, Math.min(maxY, this.ty));
    // a world that fits on an axis is centred there instead of scrolled
    if (this.center && worldW <= viewW) this.tx = (worldW - viewW) / 2;
    if (this.center && worldH <= viewH) this.ty = (worldH - viewH) / 2;
  }

  /** Integer render position, with optional shake. */
  get rx(): number {
    const s = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    return Math.round(this.x + s);
  }

  get ry(): number {
    const s = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    return Math.round(this.y + s);
  }

  update(): void {
    this.x = this.tx;
    this.y = this.ty;
  }
}
