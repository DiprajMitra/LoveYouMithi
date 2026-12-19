/**
 * Callbacks the React overlays use to drive the game. main.tsx fills these
 * in once the Game exists.
 */
export type ActionName = 'action' | 'mute' | 'menu' | 'back';

export const actions = {
  /** begin the story from the title screen */
  start: (): void => {},
  /** jump to a chapter by scene id */
  chapter: (_id: string): void => {},
  toggleMute: (): void => {},
  /** advance the typewriter dialogue */
  advanceDialogue: (): void => {},
  closePhoto: (): void => {},
  closeCard: (): void => {},
  /** send a press from the on-screen buttons (action / menu / back) */
  press: (_name: ActionName): void => {},
  /** the passcode gate was solved */
  unlock: (): void => {},
  /** pick an option in the choice dialog */
  choose: (_index: number): void => {},
  /** move the choice cursor (-1 / +1) */
  moveChoice: (_delta: number): void => {},
  /** the birthday letter was dismissed */
  closeLetter: (): void => {},
  /** open the memory gallery (from the letter or the HUD) */
  openGallery: (): void => {},
  closeGallery: (): void => {},
  /** show one memory large; pass null to close */
  zoom: (_id: string | null): void => {},
};
