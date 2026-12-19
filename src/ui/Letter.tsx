import { useEffect, useRef } from 'react';
import { useUI } from './useUI';
import { actions } from '../game/core/actions';
import { LETTER_BODY, LETTER_TITLE, LETTER_SIGN } from '../config';

/** The final birthday letter, on a sheet of cream paper. */
export function LetterOverlay() {
  const open = useUI((s) => s.letter);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) ref.current?.scrollTo({ top: 0 });
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal letter-backdrop">
      <div className="letter" role="dialog" aria-modal="true" aria-label={LETTER_TITLE}>
        <div className="letter-seal">♥</div>
        <h2>{LETTER_TITLE}</h2>
        <div className="letter-body" ref={ref}>
          {LETTER_BODY.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <p className="letter-sign">{LETTER_SIGN}</p>
        </div>
        <div className="letter-actions">
          <button className="btn" onClick={() => actions.openGallery()}>
            📸 Open Memory Gallery
          </button>
          <button className="btn ghost" onClick={() => actions.closeLetter()}>
            🔄 Replay Story
          </button>
        </div>
      </div>
    </div>
  );
}
