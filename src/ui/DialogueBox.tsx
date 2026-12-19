import { useEffect, useRef } from 'react';
import { useUI } from './useUI';
import { PixelCanvas } from './PixelCanvas';
import { getPortrait } from '../game/portraits';
import { audio } from '../game/audio';
import { actions } from '../game/core/actions';

const BLIP = {
  mithi: 'blipMithi',
  dip: 'blipDip',
  vendor: 'blipNpc',
  guestA: 'blipNpc',
  guestB: 'blipNpc',
  guestC: 'blipNpc',
  father: 'blipDip',
  mother: 'blipMithi',
  fatherB: 'blipDip',
  motherB: 'blipMithi',
  chaWala: 'blipNpc',
} as const;

/** Retro RPG dialogue box with a 32x32 portrait and typewriter text. */
export function DialogueBox() {
  const d = useUI((s) => s.dialogue);
  const lastChar = useRef('');

  useEffect(() => {
    if (!d) return;
    const line = d.lines[d.index];
    const text = [...line.text].slice(0, d.shown).join('');
    const ch = text[text.length - 1] ?? '';
    if (ch && ch !== lastChar.current && /\S/.test(ch)) {
      audio.sfx(BLIP[line.who]);
    }
    lastChar.current = ch;
  }, [d]);

  if (!d) return null;
  const line = d.lines[d.index];
  const shown = [...line.text].slice(0, d.shown).join('');
  const portrait = getPortrait(line.who, line.outfit, line.expr ?? 'smile');

  return (
    <div className="dlg-wrap" onClick={() => actions.advanceDialogue()}>
      <div className="dlg">
        <div className="dlg-portrait">
          <PixelCanvas source={portrait} scale={3} />
        </div>
        <div className="dlg-body">
          <div className={`dlg-name dlg-name-${line.who}`}>{line.name}</div>
          <p className="dlg-text">{shown}</p>
          <div className={`dlg-next${d.done ? ' on' : ''}`} aria-hidden>
            ▼
          </div>
        </div>
      </div>
    </div>
  );
}
