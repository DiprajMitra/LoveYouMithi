import { useEffect, useRef } from 'react';
import { useUI } from './useUI';
import { actions } from '../game/core/actions';

/** Dark-mode pixel smartphone recreating the Jan 13, 2020 Messenger chat. */
export function Phone() {
  const phone = useUI((s) => s.phone);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [phone?.messages.length, phone?.typing]);

  if (!phone) return null;

  return (
    <div className="phone-wrap" onClick={() => actions.press('action')}>
      <div className="phone">
        <div className="phone-notch" />
        <div className="phone-status">
          <span>12:39 AM</span>
          <span>▮▮▮ 4G ▭</span>
        </div>
        <div className="phone-header">
          <span className="phone-back">‹</span>
          <span className="phone-avatar">ম</span>
          <span className="phone-name">
            মিথি❤️
            <small>Active now</small>
          </span>
        </div>
        <div className="phone-body" ref={listRef}>
          {phone.messages.map((m, i) => (
            <div key={i} className={`msg msg-${m.from}`}>
              {m.text}
            </div>
          ))}
          {phone.typing && (
            <div className="msg msg-typing">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>
        <div className="phone-input">
          <span>Message…</span>
          <span className="phone-send">➤</span>
        </div>
      </div>
      {phone.prompt && <div className="phone-prompt">▶ {phone.prompt}</div>}
    </div>
  );
}
