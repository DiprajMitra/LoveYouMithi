import { useUI } from './useUI';
import { CHAPTERS } from '../config';
import { actions } from '../game/core/actions';
import { audio } from '../game/audio';
import { icon } from '../game/tiles';
import { Gallery } from './Polaroid';
import { PixelCanvas } from './PixelCanvas';

/** Top-right HUD: mute, chapter select, gallery. Plus banner/objective/prompt. */
export function Hud() {
  const screen = useUI((s) => s.screen);
  const banner = useUI((s) => s.banner);
  const objective = useUI((s) => s.objective);
  const prompt = useUI((s) => s.prompt);
  const tracker = useUI((s) => s.tracker);
  const toast = useUI((s) => s.toast);
  const muted = useUI((s) => s.muted);
  const modal = useUI(
    (s) => !!(s.dialogue || s.photo || s.card || s.choice || s.letter || s.galleryOpen || s.chaptersOpen),
  );
  const unlocked = useUI((s) => s.unlocked.length);
  const device = useUI((s) => s.device);
  const touch = useUI((s) => s.touch);

  if (screen === 'lock') return null;

  return (
    <>
      {/* the banner and the objective share a column, so a wrapped banner pushes the objective down */}
      <div className="top">
        {banner && screen !== 'title' && (
          <div className="banner" key={banner}>
            {banner}
          </div>
        )}
        {screen === 'play' && !modal && objective && <div className="objective">✦ {objective}</div>}
      </div>

      <div className="hud">
        {tracker && !modal && <div className="hud-tracker">{tracker}</div>}
        <button
          className="hud-btn"
          onClick={() => {
            audio.unlock();
            actions.toggleMute();
          }}
          title="Mute / Unmute (M)"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          <PixelCanvas source={icon(muted ? 'soundOff' : 'soundOn')} scale={2} />
        </button>
        <button className="hud-btn" onClick={() => actions.press('menu')} title="Chapters" aria-label="Chapter select">
          <PixelCanvas source={icon('menu')} scale={2} />
        </button>
        <button className="hud-btn" onClick={() => actions.press('back')} title="Memory gallery" aria-label="Memory gallery">
          <PixelCanvas source={icon('camera')} scale={2} />
          {unlocked > 0 && <span className="hud-count">{unlocked}</span>}
        </button>
      </div>

      {toast && screen === 'play' && !modal && (
        <div className="toast" key={toast}>
          {toast}
        </div>
      )}

      {screen === 'play' && !modal && prompt && (
        <div className="prompt">
          {prompt} {touch || device !== 'keyboard' ? <kbd>A</kbd> : <kbd>Space</kbd>}
        </div>
      )}
    </>
  );
}

/** Chapter select + gallery lightbox. */
export function Panels() {
  const chaptersOpen = useUI((s) => s.chaptersOpen);
  const galleryOpen = useUI((s) => s.galleryOpen);

  if (chaptersOpen) {
    return (
      <div className="modal" onClick={() => actions.press('menu')}>
        <div className="modal-inner card wide" onClick={(e) => e.stopPropagation()}>
          <h2>Chapters</h2>
          <div className="chapter-list">
            {CHAPTERS.map((c) => (
              <button key={c.id} className="chapter" disabled={!c.ready} onClick={() => actions.chapter(c.id)}>
                <span>{c.label}</span>
                {!c.ready && <small>coming soon</small>}
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => actions.press('menu')}>
            Close
          </button>
        </div>
      </div>
    );
  }

  if (galleryOpen) return <Gallery />;

  return null;
}
