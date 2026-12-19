import { useEffect, useRef, useState } from 'react';
import { Game } from './game/core/game';
import { ui } from './game/core/ui';
import { actions } from './game/core/actions';
import { audio } from './game/audio';
import { REQUIRE_PASSCODE } from './config';
import { TitleScene } from './game/scenes/title';
import { PrologueScene } from './game/scenes/prologue';
import { Chapter1Scene } from './game/scenes/chapter1';
import { Chapter2Scene } from './game/scenes/chapter2';
import { Chapter3Scene } from './game/scenes/chapter3';
import { Chapter4AScene } from './game/scenes/chapter4a';
import { Chapter4BScene } from './game/scenes/chapter4b';
import { Overlay } from './ui/Overlay';
import { TouchControls } from './ui/TouchControls';
import { useUI } from './ui/useUI';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [tall, setTall] = useState(() => window.innerHeight > window.innerWidth * 1.15);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new Game(canvas);
    setGame(game);
    const ctx = game.sceneContext;
    game.register('title', () => new TitleScene(ctx));
    game.register('prologue', () => new PrologueScene(ctx));
    game.register('ch1', () => new Chapter1Scene(ctx));
    game.register('ch2', () => new Chapter2Scene(ctx));
    game.register('ch3', () => new Chapter3Scene(ctx));
    game.register('ch4a', () => new Chapter4AScene(ctx));
    game.register('ch4b', () => new Chapter4BScene(ctx));

    game.muteHandler = () => actions.toggleMute();

    // unlock audio on the first gesture; each scene's enter() picks its own music
    game.input.onFirstGesture(() => {
      audio.unlock();
      const music = game.activeScene?.music;
      if (music) audio.playMusic(music);
    });
    audio.setOnMuteChange((m) => ui.set({ muted: m }));
    ui.set({ muted: audio.isMuted, touch: game.input.isTouchDevice });

    actions.start = () => {
      audio.unlock();
      audio.sfx('select');
      game.goto('prologue');
    };
    actions.chapter = (id) => {
      ui.set({ chaptersOpen: false, galleryOpen: false });
      audio.sfx('select');
      game.goto(id);
    };
    actions.toggleMute = () => {
      audio.unlock();
      audio.toggleMute();
    };
    actions.advanceDialogue = () => game.advanceDialogue();
    actions.closePhoto = () => game.closePhoto();
    actions.closeCard = () => game.closeCard();
    actions.press = (name) => {
      audio.unlock();
      if (name === 'menu') {
        const s = ui.get();
        if (s.photo || s.card || s.dialogue || s.choice || s.letter) return;
        audio.sfx('select');
        ui.set({ chaptersOpen: !s.chaptersOpen, galleryOpen: false, zoom: null });
      } else if (name === 'back') {
        const s = ui.get();
        if (s.photo || s.card || s.dialogue || s.choice || s.letter) return;
        audio.sfx('select');
        ui.set({ galleryOpen: !s.galleryOpen, chaptersOpen: false, zoom: null });
      } else {
        game.input.press(name);
      }
    };
    actions.unlock = () => ui.set({ locked: false, screen: 'title' });
    actions.choose = (index) => {
      audio.sfx('select');
      game.pickChoice(index);
    };
    actions.moveChoice = (delta) => {
      audio.sfx('blipNpc');
      game.moveChoice(delta);
    };
    actions.closeLetter = () => {
      audio.sfx('select');
      game.closeLetter();
    };
    actions.openGallery = () => {
      audio.sfx('select');
      ui.set({ galleryOpen: true, chaptersOpen: false, zoom: null });
    };
    actions.closeGallery = () => {
      audio.sfx('select');
      ui.set({ galleryOpen: false, zoom: null });
    };
    actions.zoom = (id) => {
      if (id) audio.sfx('pop');
      ui.set({ zoom: id });
    };

    game.start('title');
    if (REQUIRE_PASSCODE) ui.set({ screen: 'lock' });

    // handy for poking at the game from the console
    Object.assign(window, { __game: game, __ui: ui, __audio: audio });
    return () => game.stop();
  }, []);

  useEffect(() => {
    const onResize = () => setTall(window.innerHeight > window.innerWidth * 1.15);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const showTouch = useUI((s) => s.touch);
  // the canvas gives up a strip at the bottom once a finger has been used
  useEffect(() => {
    game?.resize();
  }, [game, showTouch, tall]);

  const screen = useUI((s) => s.screen);
  const modal = useUI((s) => !!(s.dialogue || s.card || s.photo || s.choice || s.letter || s.galleryOpen || s.chaptersOpen));

  return (
    <div className={`app${tall ? ' tall' : ''}`}>
      <div className="stage">
        <canvas ref={canvasRef} className="game" />
        <Overlay />
      </div>
      {showTouch && screen === 'play' && !modal && game && (
        <TouchControls
          setCenter={(x, y) => game.input.setDpadCenter(x, y)}
          onDown={(id) => game.input.dpadDown(id)}
          onMove={(id, x, y) => game.input.dpadMove(id, x, y)}
          onUp={(id) => game.input.dpadUp(id)}
        />
      )}
    </div>
  );
}
