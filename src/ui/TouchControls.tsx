import { useCallback, useEffect, useRef } from 'react';
import { actions } from '../game/core/actions';
import { audio } from '../game/audio';

interface Props {
  /** called by the D-pad so the game knows where the centre is */
  setCenter: (x: number, y: number) => void;
  onDown: (id: number) => void;
  onMove: (id: number, x: number, y: number) => void;
  onUp: (id: number) => void;
}

/** Semi-transparent pixel D-pad + A button for phones and tablets. */
export function TouchControls({ setCenter, onDown, onMove, onUp }: Props) {
  const padRef = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const el = padRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setCenter(r.left + r.width / 2, r.top + r.height / 2);
  }, [setCenter]);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [measure]);

  return (
    <div className="touch">
      <div
        ref={padRef}
        className="dpad"
        onPointerDown={(e) => {
          audio.unlock();
          try {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          } catch {
            /* capture is a nicety, not a requirement */
          }
          measure();
          onDown(e.pointerId);
          onMove(e.pointerId, e.clientX, e.clientY);
        }}
        onPointerMove={(e) => onMove(e.pointerId, e.clientX, e.clientY)}
        onPointerUp={(e) => onUp(e.pointerId)}
        onPointerCancel={(e) => onUp(e.pointerId)}
      >
        <span className="dpad-arrow up">▲</span>
        <span className="dpad-arrow down">▼</span>
        <span className="dpad-arrow left">◀</span>
        <span className="dpad-arrow right">▶</span>
        <span className="dpad-dot" />
      </div>
      <button
        className="abtn"
        onPointerDown={(e) => {
          e.preventDefault();
          audio.unlock();
          actions.press('action');
        }}
        aria-label="Interact"
      >
        A
      </button>
    </div>
  );
}
