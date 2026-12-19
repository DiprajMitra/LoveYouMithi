import { useEffect } from 'react';
import { useUI } from './useUI';
import { actions } from '../game/core/actions';

/** "Incoming call!" style dialog with two (or more) funny choices. */
export function ChoiceDialog() {
  const choice = useUI((s) => s.choice);

  useEffect(() => {
    if (!choice) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') actions.moveChoice(-1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') actions.moveChoice(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choice]);

  if (!choice) return null;

  return (
    <div className="modal">
      <div className="modal-inner card choice" role="dialog" aria-modal="true" aria-label={choice.title}>
        <div className="choice-ring">
          <span className="choice-icon">{choice.icon ?? '📱'}</span>
        </div>
        <h2>{choice.title}</h2>
        <div className="choice-options">
          {choice.options.map((o, i) => (
            <button
              key={i}
              className={`choice-btn${i === choice.index ? ' on' : ''}`}
              onMouseEnter={() => i !== choice.index && actions.moveChoice(i - choice.index)}
              onClick={() => actions.choose(i)}
            >
              <span className="choice-key">{i === choice.index ? '▶' : String.fromCharCode(65 + i)}</span>
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
