/**
 * Procedural Web Audio synthesizer: soft chiptune / music-box background
 * loops per chapter plus retro sound effects. Nothing is loaded from disk.
 */

export type Wave = 'pulse' | 'square' | 'tri' | 'sine';
export type MusicId = 'title' | 'prologue' | 'mela' | 'night' | 'ch2' | 'ch3' | 'ch4' | 'home' | 'birthday';
export type SfxId =
  | 'blipMithi'
  | 'blipDip'
  | 'blipNpc'
  | 'ping'
  | 'chime'
  | 'select'
  | 'step'
  | 'eat'
  | 'ring'
  | 'pop'
  | 'whoosh'
  | 'unlock'
  | 'sweat'
  | 'firework'
  | 'puff'
  | 'blow';

interface Note {
  freq: number;
  beats: number;
  /** raw token, used by the drum voice */
  name: string;
}

interface VoiceDef {
  notes: Note[];
  wave: Wave;
  gain: number;
  /** sustain fraction of the note length (0 = plucky) */
  sustain: number;
  octave?: number;
}

interface TrackDef {
  bpm: number;
  lead: string;
  leadWave?: Wave;
  arp?: string;
  arpWave?: Wave;
  bass?: string;
  drums?: string;
  ambient?: 'ocean' | 'crickets' | 'crowd';
  loop?: boolean;
  /** delay before the melody starts (seconds) */
  delay?: number;
}

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteFreq(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) return 0;
  let n = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  n += (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (n - 69) / 12);
}

function parse(src: string): Note[] {
  return src
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const [name, beats] = tok.split(':');
      return { freq: name === '-' ? 0 : noteFreq(name), beats: Number(beats ?? 1), name };
    });
}

const TRACKS: Record<MusicId, TrackDef> = {
  // gentle music-box lullaby
  title: {
    bpm: 84,
    leadWave: 'sine',
    lead: `
      C5:1 E5:1 G5:1 E5:1  A5:1 G5:1 E5:2
      F5:1 A5:1 G5:1 E5:1  D5:3 -:1
      C5:1 E5:1 G5:1 C6:1  B5:1 A5:1 G5:2
      F5:1 E5:1 D5:1 E5:1  C5:4`,
    arp: `
      C4 E4 G4 E4  A3 C4 E4 C4  F3 A3 C4 A3  G3 B3 D4 B3
      C4 E4 G4 E4  E3 G3 B3 G3  F3 A3 D4 A3  C4 E4 G4 C4`,
    bass: 'C3:4 A2:4 F2:4 G2:4 C3:4 E3:4 F3:4 C3:4',
  },
  // 12:39 AM — sparse and a little lonely
  prologue: {
    bpm: 70,
    leadWave: 'tri',
    lead: `
      A4:2 C5:2  E5:2 D5:2  C5:2 A4:2  -:4
      F4:2 A4:2  C5:2 B4:2  A4:4  -:4`,
    arp: `
      A3 E4 A4 E4  G3 D4 G4 D4  F3 C4 F4 C4  E3 B3 E4 B3
      F3 C4 F4 C4  G3 D4 G4 D4  A3 E4 A4 E4  A3 E4 A4 E4`,
    bass: 'A2:4 G2:4 F2:4 E2:4 F2:4 G2:4 A2:4 A2:4',
    ambient: 'crickets',
  },
  // festive school mela
  mela: {
    bpm: 112,
    leadWave: 'pulse',
    lead: `
      D5:0.5 E5:0.5 F#5:1 A5:1 F#5:1  E5:1 D5:1 B4:2
      D5:0.5 E5:0.5 F#5:1 A5:1 B5:1  A5:1 F#5:1 E5:2
      F#5:0.5 A5:0.5 B5:1 A5:1 F#5:1  E5:1 F#5:1 D5:2
      B4:0.5 D5:0.5 E5:1 F#5:1 E5:1  D5:4`,
    arp: `
      D4 F#4 A4 F#4  B3 D4 F#4 D4  G3 B3 D4 B3  A3 D4 F#4 E4
      D4 F#4 A4 F#4  B3 D4 F#4 D4  G3 B3 E4 G4  D4 F#4 A4 D4`,
    bass: 'D3:2 A2:2 B2:2 F#2:2 G2:2 D3:2 A2:2 A2:2 D3:2 A2:2 B2:2 F#2:2 G2:2 E2:2 D3:4',
    drums: 'k:0.5 h:0.5 t:0.5 h:0.5',
    ambient: 'crowd',
  },
  // the late-night phone call
  night: {
    bpm: 72,
    leadWave: 'sine',
    lead: `
      A4:2 C5:2  F5:3 E5:1  D5:2 C5:2  A4:4
      Bb4:2 D5:2  F5:3 G5:1  A5:2 G5:2  F5:4`,
    arp: `
      F3 A3 C4 A3  F3 A3 C4 A3  Bb3 D4 F4 D4  F3 A3 C4 A3
      G3 Bb3 D4 Bb3  Bb3 D4 F4 D4  C4 E4 G4 E4  F3 A3 C4 F4`,
    bass: 'F2:4 F2:4 Bb2:4 F2:4 G2:4 Bb2:4 C3:4 F2:4',
    ambient: 'crickets',
  },
  // Kuakata — dreamy ocean
  ch2: {
    bpm: 80,
    leadWave: 'sine',
    lead: `
      D5:2 G5:2  B5:3 A5:1  G5:2 E5:2  D5:4
      E5:2 G5:2  A5:3 B5:1  A5:2 G5:2  D5:4`,
    arp: `
      G3 B3 D4 B3  E3 G3 B3 G3  C4 E4 G4 E4  G3 B3 D4 B3
      C4 E4 G4 E4  D4 F#4 A4 F#4  D4 F#4 A4 D5  G3 B3 D4 G4`,
    bass: 'G2:4 E2:4 C3:4 G2:4 C3:4 D3:4 D3:4 G2:4',
    ambient: 'ocean',
  },
  // Dhaka evenings — lo-fi
  ch3: {
    bpm: 88,
    leadWave: 'pulse',
    lead: `
      E5:1 G5:1 B5:2  A5:1 G5:1 E5:2  D5:1 E5:1 G5:2  F#5:3 -:1
      E5:1 G5:1 B5:2  D6:1 B5:1 A5:2  G5:1 F#5:1 E5:2  E5:4`,
    arp: `
      E3 G3 B3 D4  E3 G3 B3 D4  D3 F#3 A3 C4  D3 F#3 A3 C4
      E3 G3 B3 D4  E3 G3 B3 D4  C3 E3 G3 B3  B2 D3 F#3 A3`,
    bass: 'E2:4 E2:4 D2:4 D2:4 E2:4 E2:4 C2:4 B1:4',
  },
  // temple bells
  ch4: {
    bpm: 76,
    leadWave: 'sine',
    lead: `
      E5:2 A5:2  C#6:3 B5:1  A5:2 E5:2  F#5:4
      D5:2 F#5:2  A5:3 B5:1  C#6:2 B5:2  A5:4`,
    arp: `
      A3 C#4 E4 C#4  A3 C#4 E4 C#4  F#3 A3 C#4 A3  D3 F#3 A3 F#3
      D3 F#3 A3 F#3  A3 C#4 E4 C#4  E3 A3 B3 E4  A3 C#4 E4 A4`,
    bass: 'A2:4 A2:4 F#2:4 D2:4 D2:4 A2:4 E2:4 A2:4',
  },
  // home
  home: {
    bpm: 80,
    leadWave: 'sine',
    lead: `
      G5:1 E5:1 C5:2  E5:1 G5:1 C6:2  A5:1 G5:1 E5:2  D5:4
      G5:1 E5:1 C5:2  F5:1 A5:1 G5:2  E5:1 D5:1 C5:2  C5:4`,
    arp: `
      C4 E4 G4 E4  C4 E4 G4 E4  A3 C4 E4 C4  G3 B3 D4 B3
      C4 E4 G4 E4  F3 A3 C4 A3  G3 B3 D4 B3  C4 E4 G4 C4`,
    bass: 'C3:4 C3:4 A2:4 G2:4 C3:4 F2:4 G2:4 C3:4',
  },
  // Happy Birthday (C major, 3/4)
  birthday: {
    bpm: 104,
    loop: false,
    leadWave: 'pulse',
    lead: `
      G4:0.75 G4:0.25 A4:1 G4:1 C5:1 B4:2
      G4:0.75 G4:0.25 A4:1 G4:1 D5:1 C5:2
      G4:0.75 G4:0.25 G5:1 E5:1 C5:1 B4:1 A4:2
      F5:0.75 F5:0.25 E5:1 C5:1 D5:1 C5:3`,
    arp: `
      C4 E4 G4  C4 E4 G4  C4 E4 G4  C4 E4 G4
      G3 B3 D4  G3 B3 D4  G3 B3 D4  G3 B3 D4
      C4 E4 G4  C4 E4 G4  C4 E4 G4  C4 E4 G4
      F3 A3 C4  F3 A3 C4  G3 B3 D4  C4 E4 G4`,
    bass: 'C3:3 G2:3 G2:3 C3:3 G2:3 G2:3 C3:3 C3:3 F2:3 C3:3 G2:3 C3:3',
  },
};

interface VoiceState extends VoiceDef {
  idx: number;
  next: number;
}

const MUTE_KEY = 'mithi-dip-muted';

export class GameAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private pulse: PeriodicWave | null = null;
  private noise: AudioBuffer | null = null;
  private muted = false;
  private voices: VoiceState[] = [];
  private beat = 0.5;
  private current: MusicId | null = null;
  private wantMusic: MusicId | null = null;
  private ambient: { stop: () => void } | null = null;
  private onMuteChange: ((m: boolean) => void) | null = null;
  private lastBlip = 0;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  get isMuted(): boolean {
    return this.muted;
  }

  setOnMuteChange(cb: (m: boolean) => void): void {
    this.onMuteChange = cb;
  }

  /** Must be called from a user gesture. Safe to call repeatedly. */
  unlock(): void {
    if (!this.ctx && !this.buildGraph()) return;
    if (this.ctx!.state === 'suspended') void this.ctx!.resume();
  }

  /** Create the AudioContext and wire up the buses. Returns false if unsupported. */
  private buildGraph(): boolean {
    const ctx = this.createContext();
    if (!ctx) return false;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.34;
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 3200;
    this.musicBus.connect(warm).connect(this.master);

    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.5;
    this.sfxBus.connect(this.master);

    // 25% pulse wave — the classic soft chiptune lead
    const n = 24;
    const real = new Float32Array(n + 1);
    const imag = new Float32Array(n + 1);
    const d = 0.25;
    for (let i = 1; i <= n; i++) real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * d);
    this.pulse = ctx.createPeriodicWave(real, imag);

    const len = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    window.setInterval(() => this.tick(), 50);
    if (this.wantMusic) {
      const id = this.wantMusic;
      this.wantMusic = null;
      this.playMusic(id);
    }
    return true;
  }

  private createContext(): AudioContext | null {
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      const ctx = new AC();
      this.ctx = ctx;
      return ctx;
    } catch {
      return null;
    }
  }

  setMuted(m: boolean): void {
    this.muted = m;
    try {
      localStorage.setItem(MUTE_KEY, m ? '1' : '0');
    } catch {
      /* ignore */
    }
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setTargetAtTime(m ? 0 : 0.8, t, 0.03);
    }
    this.onMuteChange?.(m);
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // ---------------------------------------------------------------- music

  playMusic(id: MusicId): void {
    if (!this.ctx) {
      this.wantMusic = id;
      return;
    }
    if (this.current === id) return;
    this.stopMusic();
    const def = TRACKS[id];
    const ctx = this.ctx;
    const start = ctx.currentTime + 0.12 + (def.delay ?? 0);
    this.beat = 60 / def.bpm;
    this.voices = [];
    const add = (src: string | undefined, wave: Wave, gain: number, sustain: number) => {
      if (!src) return;
      this.voices.push({ notes: parse(src), wave, gain, sustain, idx: 0, next: start });
    };
    add(def.lead, def.leadWave ?? 'pulse', 0.5, 0.55);
    add(def.arp, def.arpWave ?? 'tri', 0.22, 0.3);
    add(def.bass, 'tri', 0.42, 0.7);
    add(def.drums, 'square', 0.3, 0);
    this.current = id;
    this.loop = def.loop ?? true;
    if (def.ambient) this.startAmbient(def.ambient);
    this.tick();
  }

  private loop = true;

  stopMusic(): void {
    this.current = null;
    this.voices = [];
    this.stopAmbient();
  }

  private tick(): void {
    const ctx = this.ctx;
    if (!ctx || !this.current) return;
    const ahead = ctx.currentTime + 0.25;
    for (const v of this.voices) {
      let guard = 0;
      while (v.next < ahead && guard++ < 32) {
        if (v.idx >= v.notes.length) {
          if (!this.loop) break;
          v.idx = 0;
        }
        const n = v.notes[v.idx++];
        const dur = n.beats * this.beat;
        if (v.wave === 'square' && n.freq === 0) this.drum(n.name, v.next, v.gain);
        else if (n.freq > 0) this.tone(n.freq, v.next, dur, v.wave, v.gain, this.musicBus, v.sustain);
        v.next += dur;
      }
    }
  }

  private startAmbient(kind: 'ocean' | 'crickets' | 'crowd'): void {
    const ctx = this.ctx!;
    this.stopAmbient();
    const out = ctx.createGain();
    out.gain.value = 0;
    out.connect(this.musicBus);
    const nodes: AudioNode[] = [];
    const timers: number[] = [];
    const t = ctx.currentTime;

    if (kind === 'ocean' || kind === 'crowd') {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = kind === 'ocean' ? 520 : 900;
      const swell = ctx.createGain();
      swell.gain.value = 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = kind === 'ocean' ? 0.16 : 0.4;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.4;
      lfo.connect(lfoGain).connect(swell.gain);
      src.connect(lp).connect(swell).connect(out);
      src.start(t);
      lfo.start(t);
      nodes.push(src, lfo);
      out.gain.setTargetAtTime(kind === 'ocean' ? 0.55 : 0.12, t, 0.6);
    } else {
      // crickets: tiny chirps scattered around
      const chirp = () => {
        if (!this.ctx || this.current !== 'prologue' && this.current !== 'night') return;
        const now = this.ctx.currentTime;
        const f = 4100 + Math.random() * 500;
        for (let i = 0; i < 3; i++) this.tone(f, now + i * 0.07, 0.035, 'sine', 0.05, this.musicBus, 0);
      };
      timers.push(window.setInterval(chirp, 1400));
      out.gain.value = 1;
    }
    this.ambient = {
      stop: () => {
        const now = ctx.currentTime;
        out.gain.setTargetAtTime(0, now, 0.25);
        for (const tm of timers) window.clearInterval(tm);
        window.setTimeout(() => {
          for (const n of nodes) {
            try {
              if ('stop' in n) (n as AudioScheduledSourceNode).stop();
            } catch {
              /* already stopped */
            }
          }
          out.disconnect();
        }, 900);
      },
    };
  }

  private stopAmbient(): void {
    this.ambient?.stop();
    this.ambient = null;
  }

  // ---------------------------------------------------------------- synth

  private tone(
    freq: number,
    start: number,
    dur: number,
    wave: Wave,
    gain: number,
    bus: AudioNode,
    sustain: number,
    attack = 0.008,
  ): void {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    if (wave === 'pulse' && this.pulse) osc.setPeriodicWave(this.pulse);
    else osc.type = wave === 'tri' ? 'triangle' : wave === 'pulse' ? 'square' : wave;
    osc.frequency.setValueAtTime(freq, start);

    const g = ctx.createGain();
    const hold = Math.max(0.02, dur * sustain);
    const rel = Math.max(0.05, dur - hold);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(gain, start + attack);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.45), start + attack + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, start + attack + hold + rel);

    osc.connect(g).connect(bus);
    osc.start(start);
    osc.stop(start + attack + hold + rel + 0.03);
  }

  private drum(kind: string, start: number, gain: number): void {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.connect(this.musicBus);
    if (kind === 'k') {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(130, start);
      o.frequency.exponentialRampToValueAtTime(48, start + 0.13);
      g.gain.setValueAtTime(gain * 1.1, start);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      o.connect(g);
      o.start(start);
      o.stop(start + 0.18);
    } else if (kind === 't') {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(320, start);
      o.frequency.exponentialRampToValueAtTime(190, start + 0.08);
      g.gain.setValueAtTime(gain * 0.6, start);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
      o.connect(g);
      o.start(start);
      o.stop(start + 0.12);
    } else {
      this.noiseBurst(start, 0.035, gain * 0.25, 7000, 'highpass', this.musicBus);
    }
  }

  private noiseBurst(
    start: number,
    dur: number,
    gain: number,
    freq: number,
    type: BiquadFilterType,
    bus: AudioNode,
    sweepTo?: number,
  ): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, start);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, start + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(bus);
    src.start(start, Math.random() * 0.5);
    src.stop(start + dur + 0.02);
  }

  // ---------------------------------------------------------------- sfx

  sfx(id: SfxId): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const b = this.sfxBus;
    switch (id) {
      case 'blipMithi':
      case 'blipDip':
      case 'blipNpc': {
        if (t - this.lastBlip < 0.03) return;
        this.lastBlip = t;
        const base = id === 'blipMithi' ? 760 : id === 'blipDip' ? 430 : 560;
        const f = base * (0.94 + Math.random() * 0.12);
        this.tone(f, t, 0.045, 'pulse', 0.16, b, 0);
        break;
      }
      case 'select':
        this.tone(660, t, 0.05, 'pulse', 0.2, b, 0);
        this.tone(990, t + 0.05, 0.08, 'pulse', 0.2, b, 0);
        break;
      case 'step':
        this.noiseBurst(t, 0.05, 0.05, 900, 'lowpass', b);
        break;
      case 'eat':
        this.noiseBurst(t, 0.07, 0.2, 2400, 'bandpass', b);
        this.noiseBurst(t + 0.16, 0.07, 0.18, 2000, 'bandpass', b);
        this.noiseBurst(t + 0.32, 0.08, 0.16, 2600, 'bandpass', b);
        break;
      case 'ping':
        // messenger-style notification
        this.tone(1318.5, t, 0.16, 'sine', 0.32, b, 0.2);
        this.tone(1760, t + 0.11, 0.3, 'sine', 0.32, b, 0.2);
        break;
      case 'ring':
        for (let i = 0; i < 8; i++) this.tone(i % 2 === 0 ? 1400 : 1050, t + i * 0.2, 0.11, 'square', 0.09, b, 0.4);
        break;
      case 'chime':
        [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
          this.tone(f, t + i * 0.08, 0.5, 'sine', 0.26, b, 0.1);
          this.tone(f * 2, t + i * 0.08, 0.25, 'sine', 0.07, b, 0);
        });
        break;
      case 'unlock':
        // camera shutter + sparkle
        this.noiseBurst(t, 0.05, 0.3, 3000, 'bandpass', b);
        this.noiseBurst(t + 0.09, 0.07, 0.25, 2200, 'bandpass', b);
        [1568, 2093, 2637].forEach((f, i) => this.tone(f, t + 0.2 + i * 0.09, 0.4, 'sine', 0.2, b, 0.1));
        break;
      case 'sweat':
        this.tone(880, t, 0.07, 'tri', 0.25, b, 0);
        this.tone(622, t + 0.09, 0.14, 'tri', 0.25, b, 0);
        break;
      case 'pop':
        this.tone(520, t, 0.06, 'sine', 0.35, b, 0);
        this.tone(1040, t + 0.03, 0.06, 'sine', 0.2, b, 0);
        break;
      case 'whoosh':
        this.noiseBurst(t, 0.45, 0.14, 400, 'bandpass', b, 2600);
        break;
      case 'puff':
        this.noiseBurst(t, 0.3, 0.2, 1800, 'lowpass', b, 500);
        break;
      case 'blow':
        // a breath: filtered noise swelling in, then rushing out
        this.noiseBurst(t, 0.55, 0.26, 900, 'bandpass', b, 2600);
        this.noiseBurst(t + 0.05, 0.5, 0.12, 3200, 'highpass', b);
        break;
      case 'firework': {
        const at = t + Math.random() * 0.05;
        this.tone(180, at, 0.25, 'sine', 0.5, b, 0);
        this.tone(90, at, 0.3, 'sine', 0.5, b, 0);
        this.noiseBurst(at, 0.5, 0.3, 1200, 'bandpass', b, 400);
        for (let i = 0; i < 9; i++) {
          this.noiseBurst(at + 0.12 + Math.random() * 0.55, 0.035, 0.12, 5000 + Math.random() * 3000, 'highpass', b);
        }
        break;
      }
    }
  }

  /** Looping ring for the prologue phone. Returns a stop function. */
  startRing(): () => void {
    const iv = window.setInterval(() => this.sfx('ring'), 2200);
    this.sfx('ring');
    return () => window.clearInterval(iv);
  }
}

export const audio = new GameAudio();
