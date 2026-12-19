/**
 * Prologue — an interactive phone cutscene recreating the 12:39 AM Messenger
 * chat. The React overlay draws the phone; this scene drives the script.
 */
import type { Scene, SceneContext } from '../core/game';
import { ui, type PhoneMsg } from '../core/ui';
import { audio } from '../audio';
import { photo } from '../../config';

const SCRIPT: Array<{ delay: number; msg: PhoneMsg; typing?: number; sfx?: 'ping' | 'ring' }> = [
  { delay: 0.9, msg: { from: 'system', text: 'JAN 13, 12:39 AM — You missed a video chat with মিথি❤️' }, sfx: 'ring' },
  { delay: 1.5, msg: { from: 'dip', text: '🐸???' }, typing: 0.9, sfx: 'ping' },
  { delay: 1.3, msg: { from: 'mithi', text: 'Call geche naa 🙄' }, typing: 1.1, sfx: 'ping' },
  { delay: 0.9, msg: { from: 'mithi', text: 'Sorry...' }, typing: 0.7, sfx: 'ping' },
  { delay: 1.2, msg: { from: 'dip', text: '🙄ok' }, typing: 0.6, sfx: 'ping' },
];

type Phase = 'chat' | 'photo' | 'done';

export class PrologueScene implements Scene {
  readonly id = 'prologue';
  readonly music = 'prologue' as const;
  private msgs: PhoneMsg[] = [];
  private step = 0;
  private timer = 0;
  private typingLeft = 0;
  private phase: Phase = 'chat';
  private t = 0;

  private readonly sc: SceneContext;

  constructor(sc: SceneContext) {
    this.sc = sc;
  }

  enter(): void {
    ui.reset({ screen: 'phone', banner: 'January 13, 2020 — 12:39 AM' });
    this.msgs = [];
    this.step = 0;
    this.timer = SCRIPT[0].delay;
    this.typingLeft = 0;
    this.phase = 'chat';
    this.t = 0;
    this.publish();
    audio.playMusic('prologue');
  }

  private publish(): void {
    ui.set({
      phone: {
        messages: this.msgs.map((m) => ({ ...m })),
        prompt: this.phase === 'chat' && this.step >= SCRIPT.length ? 'Press Space / A / Tap' : null,
        typing: this.typingLeft > 0,
      },
    });
  }

  tick(dt: number): void {
    this.t += dt;
    if (this.phase !== 'chat') return;
    if (this.typingLeft > 0) {
      this.typingLeft -= dt;
      if (this.typingLeft <= 0) {
        const s = SCRIPT[this.step];
        this.msgs = [...this.msgs, s.msg];
        if (s.sfx) audio.sfx(s.sfx);
        this.step++;
        if (this.step < SCRIPT.length) {
          const next = SCRIPT[this.step];
          if (next.typing) this.typingLeft = next.typing;
          else this.timer = next.delay;
        }
        this.publish();
      }
      return;
    }
    if (this.step < SCRIPT.length) {
      this.timer -= dt;
      if (this.timer <= 0) {
        const s = SCRIPT[this.step];
        if (s.typing) {
          this.typingLeft = s.typing;
          this.publish();
        } else {
          this.msgs = [...this.msgs, s.msg];
          if (s.sfx) audio.sfx(s.sfx);
          this.step++;
          if (this.step < SCRIPT.length) this.timer = SCRIPT[this.step].delay;
          this.publish();
        }
      }
    }
  }

  update(_dt: number): void {
    const act = this.sc.input.consume('action');
    if (this.phase === 'chat') {
      // let an impatient player hurry the chat along
      if (act && this.step < SCRIPT.length && this.typingLeft <= 0) {
        this.timer = 0;
      } else if (act && this.step >= SCRIPT.length && this.typingLeft <= 0) {
        this.phase = 'photo';
        ui.set({ phone: null });
        audio.sfx('unlock');
        const p = photo('messenger');
        ui.unlock(p.id);
        this.sc.showPhoto(p, () => {
          this.phase = 'done';
          this.sc.goto('ch1');
        });
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { viewW, viewH } = this.sc;
    // dark bedroom backdrop with a soft phone glow
    ctx.fillStyle = '#0a0b1c';
    ctx.fillRect(0, 0, viewW, viewH);
    const g = ctx.createRadialGradient(viewW / 2, viewH / 2, 10, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.6);
    g.addColorStop(0, `rgba(70, 90, 170, ${0.28 + Math.sin(this.t * 1.4) * 0.04})`);
    g.addColorStop(1, 'rgba(10, 11, 28, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
    // twinkling dust
    for (let i = 0; i < 26; i++) {
      const x = (i * 97) % viewW;
      const y = (i * 53) % viewH;
      const a = 0.2 + 0.3 * Math.sin(this.t * (1 + (i % 5) * 0.4) + i);
      if (a > 0.05) {
        ctx.globalAlpha = a;
        ctx.fillStyle = i % 3 === 0 ? '#ffd0e0' : '#cfe6ff';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.globalAlpha = 1;
  }
}
