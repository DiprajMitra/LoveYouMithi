import { useUI } from './useUI';
import { DialogueBox } from './DialogueBox';
import { CardModal, PhotoModal } from './Polaroid';
import { Hud, Panels } from './Hud';
import { Phone } from './Phone';
import { LockScreen, TitleScreen } from './TitleScreen';
import { ChoiceDialog } from './ChoiceDialog';
import { LetterOverlay } from './Letter';
import { PASSCODE, PASSCODE_HINT } from '../config';

/** All DOM overlays layered on top of the game canvas. */
export function Overlay() {
  const screen = useUI((s) => s.screen);
  const fade = useUI((s) => s.fade);
  const flash = useUI((s) => s.flash);

  return (
    <div className="overlay">
      {screen === 'lock' && <LockScreen code={PASSCODE} hint={PASSCODE_HINT} />}
      {screen !== 'lock' && (
        <>
          <TitleScreen />
          <Phone />
          <Hud />
          <DialogueBox />
          <PhotoModal />
          <CardModal />
          <ChoiceDialog />
          <LetterOverlay />
          <Panels />
        </>
      )}
      <div className="flash" style={{ opacity: flash }} />
      <div className="fade" style={{ opacity: fade }} />
    </div>
  );
}
