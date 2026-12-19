import { useEffect, useRef } from 'react';

interface Props {
  source: HTMLCanvasElement | null;
  scale?: number;
  className?: string;
  /** CSS size in px; defaults to the canvas size times scale */
  size?: number;
  title?: string;
  /** let CSS size the canvas (fills its parent) instead of using scale/size */
  fluid?: boolean;
}

/** Blits an offscreen pixel-art canvas into a crisp, integer-scaled element. */
export function PixelCanvas({ source, scale = 4, className, size, title, fluid }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !source) return;
    el.width = source.width;
    el.height = source.height;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(source, 0, 0);
  }, [source]);

  const w = size ?? (source ? source.width * scale : 0);
  const h = size ? (source ? Math.round((size * source.height) / source.width) : 0) : source ? source.height * scale : 0;
  const style: React.CSSProperties = fluid
    ? { width: '100%', height: '100%', imageRendering: 'pixelated' }
    : { width: w, height: h, imageRendering: 'pixelated' };

  return <canvas ref={ref} className={className} title={title} style={style} />;
}
