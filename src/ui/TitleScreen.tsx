import { useEffect, useRef, useState } from 'react';
import { useUI } from './useUI';
import { SUBTITLE, TITLE } from '../config';
import { actions } from '../game/core/actions';
import { audio } from '../game/audio';

/** "Press Start" style title overlay drawn over the night-sky canvas. */
export function TitleScreen() {
  const screen = useUI((s) => s.screen);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (screen !== 'title') return;
    const t = window.setTimeout(() => setReady(true), 500);
    return () => window.clearTimeout(t);
  }, [screen]);

  if (screen !== 'title') return null;

  return (
    <div className="title" onClick={() => ready && actions.start()}>
      <div className="title-top">
        <h1>
          {TITLE.split('').map((ch, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.045}s` }}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </h1>
        <p className="subtitle">{SUBTITLE}</p>
      </div>
      <div className={`title-start${ready ? ' on' : ''}`}>▶ Press Space / Tap to begin</div>
    </div>
  );
}

/** Optional 4-digit passcode gate (REQUIRE_PASSCODE in config.ts). */
export function LockScreen({ code, hint }: { code: string; hint: string }) {
  const [digits, setDigits] = useState('');
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = (value: string) => {
    if (value === code) {
      audio.unlock();
      audio.sfx('chime');
      actions.unlock();
    } else {
      setShake(true);
      audio.sfx('sweat');
      window.setTimeout(() => {
        setShake(false);
        setDigits('');
      }, 450);
    }
  };

  const onChange = (value: string) => {
    const v = value.replace(/\D/g, '').slice(0, 4);
    setDigits(v);
    if (v.length === 4) submit(v);
  };

  return (
    <div className="lock">
      <div className={`lock-box${shake ? ' shake' : ''}`}>
        <div className="lock-heart">♥</div>
        <h2>For Mithi’s eyes only</h2>
        <div className="lock-dots">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={i < digits.length ? 'on' : ''} />
          ))}
        </div>
        <input
          ref={inputRef}
          className="lock-input"
          inputMode="numeric"
          autoComplete="off"
          value={digits}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Passcode"
        />
        <p className="lock-hint">Hint: {hint}</p>
      </div>
    </div>
  );
}
