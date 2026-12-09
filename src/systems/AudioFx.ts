import { SPECTRA, SpectrumId } from '../data/spectra';

/** Efeitos sonoros sintetizados via WebAudio - sem assets externos. */
export class AudioFx {
  muted = false;
  private ctx: AudioContext | null = null;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      this.ctx = new Ctor();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private tone(
    freq: number,
    opts: { dur?: number; type?: OscillatorType; vol?: number; slide?: number; delay?: number } = {},
  ): void {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const { dur = 0.09, type = 'square', vol = 0.03, slide = 0, delay = 0 } = opts;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  jump(): void {
    this.tone(300, { slide: 180, dur: 0.1, vol: 0.025 });
  }

  doubleJump(): void {
    this.tone(420, { slide: 200, dur: 0.09, vol: 0.025, type: 'triangle' });
  }

  switchTo(id: SpectrumId): void {
    const p = SPECTRA[id].pitch;
    this.tone(p, { dur: 0.08, type: 'triangle', vol: 0.035 });
    this.tone(p * 1.5, { dur: 0.1, type: 'triangle', vol: 0.03, delay: 0.06 });
  }

  deny(): void {
    this.tone(110, { dur: 0.08, vol: 0.03 });
  }

  collect(id: SpectrumId): void {
    const p = SPECTRA[id].pitch;
    this.tone(p, { dur: 0.06, type: 'sine', vol: 0.035 });
    this.tone(p * 2, { dur: 0.08, type: 'sine', vol: 0.03, delay: 0.05 });
  }

  chip(): void {
    [330, 440, 550, 660].forEach((f, i) => this.tone(f, { dur: 0.07, type: 'triangle', vol: 0.03, delay: i * 0.05 }));
  }

  pound(): void {
    this.tone(120, { slide: -60, dur: 0.14, type: 'sawtooth', vol: 0.04 });
  }

  dash(): void {
    this.tone(500, { slide: -260, dur: 0.12, type: 'sawtooth', vol: 0.025 });
  }

  blink(): void {
    this.tone(700, { slide: 400, dur: 0.08, type: 'sine', vol: 0.035 });
  }

  reveal(): void {
    [523, 659, 784].forEach((f, i) => this.tone(f, { dur: 0.1, type: 'sine', vol: 0.025, delay: i * 0.05 }));
  }

  shield(): void {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, { dur: 0.12, type: 'triangle', vol: 0.03, delay: i * 0.07 }));
  }

  death(): void {
    this.tone(320, { slide: -240, dur: 0.3, type: 'sawtooth', vol: 0.04 });
  }

  roomClear(): void {
    [392, 494, 587, 784].forEach((f, i) => this.tone(f, { dur: 0.12, type: 'triangle', vol: 0.035, delay: i * 0.08 }));
  }

  win(): void {
    [392, 494, 587, 784, 988, 1175].forEach((f, i) =>
      this.tone(f, { dur: 0.16, type: 'triangle', vol: 0.04, delay: i * 0.09 }),
    );
  }
}

export const audio = new AudioFx();
