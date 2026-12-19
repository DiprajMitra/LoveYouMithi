import { useEffect, useRef, useState } from 'react';
import { useUI } from './useUI';
import { PixelCanvas } from './PixelCanvas';
import { fallbackArt } from '../game/fallback';
import { actions } from '../game/core/actions';
import { audio } from '../game/audio';
import { GALLERY_ORDER, PHOTOS, photo as photoById, type FallbackArt, type PhotoDef } from '../config';

function PolaroidFrame({
  src,
  fallback,
  caption,
  golden,
  compact,
  locked,
  tilt,
  onClick,
}: {
  src?: string;
  fallback: FallbackArt;
  caption: string;
  golden?: boolean;
  compact?: boolean;
  locked?: boolean;
  /** degrees; small alternating tilt for the gallery wall */
  tilt?: number;
  onClick?: () => void;
}) {
  // 'loading' -> 'loaded' | 'failed'. The pixel-art version sits underneath the
  // whole time, so a slow or missing photo always has something to show.
  const [state, setState] = useState<'loading' | 'loaded' | 'failed'>('loading');
  const cls = `polaroid${golden ? ' golden' : ''}${compact ? ' compact' : ''}${locked ? ' locked' : ''}`;

  const inner = (
    <>
      <div className="polaroid-photo">
        {locked ? (
          <div className="polaroid-locked">
            <span>🔒</span>
          </div>
        ) : (
          <>
            <PixelCanvas source={fallbackArt(fallback)} className="polaroid-art" fluid />
            {src && state !== 'failed' && (
              <img
                src={src}
                alt={caption}
                className={state === 'loaded' ? 'on' : ''}
                loading={compact ? 'lazy' : 'eager'}
                decoding="async"
                onLoad={() => setState('loaded')}
                onError={() => setState('failed')}
                draggable={false}
              />
            )}
          </>
        )}
      </div>
      <figcaption>{locked ? 'Locked memory' : caption}</figcaption>
    </>
  );

  if (onClick) {
    return (
      <button className={cls} style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined} onClick={onClick}>
        {inner}
      </button>
    );
  }
  return (
    <figure className={cls} style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}>
      {inner}
    </figure>
  );
}

/** A photo in a Polaroid frame; falls back to pixel art if the file is missing. */
export function PolaroidPhoto(props: {
  src?: string;
  fallback: FallbackArt;
  caption: string;
  golden?: boolean;
  compact?: boolean;
}) {
  return <PolaroidFrame {...props} />;
}

/** The reveal modal shown when a memory is unlocked. */
export function PhotoModal() {
  const photo = useUI((s) => s.photo);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (photo) closeRef.current?.focus();
  }, [photo]);

  if (!photo) return null;

  return (
    <div className="modal" onClick={() => actions.closePhoto()}>
      <div className="modal-inner" onClick={(e) => e.stopPropagation()}>
        <div className="unlock-tag">New memory unlocked ✨</div>
        <PolaroidFrame src={photo.src} fallback={photo.fallback} caption={photo.caption} golden={photo.golden} />
        <button ref={closeRef} className="btn" onClick={() => actions.closePhoto()}>
          Keep it ♥
        </button>
      </div>
    </div>
  );
}

/** Simple text card (intro / chapter end). */
export function CardModal() {
  const card = useUI((s) => s.card);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (card) {
      btnRef.current?.focus();
      audio.sfx('chime');
    }
  }, [card]);

  if (!card) return null;

  return (
    <div className="modal" onClick={() => actions.closeCard()}>
      <div className="modal-inner card" onClick={(e) => e.stopPropagation()}>
        <h2>{card.title}</h2>
        {card.text.split('\n\n').map((para, i) => (
          <p key={i}>{para}</p>
        ))}
        <button ref={btnRef} className="btn" onClick={() => actions.closeCard()}>
          {card.button ?? 'Continue'}
        </button>
      </div>
    </div>
  );
}

/** Every memory as a tilted Polaroid; click one to zoom. */
export function Gallery() {
  const unlocked = useUI((s) => s.unlocked);
  const zoomId = useUI((s) => s.zoom);
  const count = PHOTOS.filter((p) => unlocked.includes(p.id)).length;
  const ordered = GALLERY_ORDER.map((id) => photoById(id));
  const zoomed: PhotoDef | null = zoomId ? photoById(zoomId) : null;

  return (
    <div className="modal gallery-backdrop" onClick={() => actions.closeGallery()}>
      <div className="modal-inner card wide gallery-card" onClick={(e) => e.stopPropagation()}>
        <h2>Our Memories</h2>
        <p className="gallery-count">
          {count} of {ordered.length} unlocked
        </p>
        <div className="gallery">
          {ordered.map((p, i) => {
            const locked = !unlocked.includes(p.id);
            return (
              <PolaroidFrame
                key={p.id}
                src={p.src}
                fallback={p.fallback}
                caption={p.caption}
                golden={p.golden}
                compact
                locked={locked}
                tilt={[-2.2, 1.6, -1.2, 2.4, -1.8, 1.1, -2.6, 1.9, -1.4, 2.1, -1][i % 11]}
                onClick={locked ? undefined : () => actions.zoom(p.id)}
              />
            );
          })}
        </div>
        <button className="btn" onClick={() => actions.closeGallery()}>
          Close
        </button>
      </div>

      {zoomed && (
        <div className="zoom" onClick={() => actions.zoom(null)}>
          <div className="zoom-inner" onClick={(e) => e.stopPropagation()}>
            <PolaroidFrame src={zoomed.src} fallback={zoomed.fallback} caption={zoomed.caption} golden={zoomed.golden} />
            <button className="btn" onClick={() => actions.zoom(null)}>
              Back to gallery
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
