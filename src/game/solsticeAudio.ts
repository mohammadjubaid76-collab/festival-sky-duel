import { CHIME_FREQUENCIES, MUTE_STORAGE_KEY } from './solsticePalette';

class SolsticeAudioSynth {
  private ctx: AudioContext | null = null;
  private hissBuffer: AudioBuffer | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch {
      // Ignore storage errors
    }
    if (!this.muted) {
      this.unlock();
      this.playTap();
    }
    return this.muted;
  }

  public unlock(): void {
    if (this.muted) return;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        this.ctx = new Ctor();
        const len = Math.floor(this.ctx.sampleRate * 1.2);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const ch = buf.getChannelData(0);
        let last = 0;
        // Soft pink-leaning noise for silky wind swells
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.08 * white) / 1.08;
          ch[i] = last * 2.4;
        }
        this.hissBuffer = buf;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
    } catch {
      // Ignore audio errors
    }
  }

  private ready(): AudioContext | null {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  public playTap(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.055);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playSpark(combo: number, isEmber: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const note = CHIME_FREQUENCIES[Math.min(Math.max(0, combo - 1), CHIME_FREQUENCIES.length - 1)];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);

    if (isEmber) {
      const overtone = ctx.createOscillator();
      const oGain = ctx.createGain();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(note * 1.5, t + 0.04);
      oGain.gain.setValueAtTime(0.001, t + 0.04);
      oGain.gain.linearRampToValueAtTime(0.075, t + 0.055);
      oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      overtone.connect(oGain);
      oGain.connect(ctx.destination);
      overtone.start(t + 0.04);
      overtone.stop(t + 0.36);
    }
  }

  public playGateBell(perfect: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const freqs = perfect ? [587.33, 880.0, 1174.66] : [587.33, 880.0];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      const delay = i * 0.03;
      osc.frequency.setValueAtTime(f, t + delay);
      gain.gain.setValueAtTime(0.001, t + delay);
      gain.gain.linearRampToValueAtTime(perfect ? 0.085 : 0.065, t + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + delay);
      osc.stop(t + delay + 0.5);
    });
  }

  public playWindSwell(): void {
    const ctx = this.ready();
    if (!ctx || !this.hissBuffer) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.hissBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, t);
    bp.frequency.exponentialRampToValueAtTime(860, t + 0.28);
    bp.frequency.exponentialRampToValueAtTime(380, t + 0.7);
    bp.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.75);
  }

  public playHaloGain(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const s = t + i * 0.045;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.09, s + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.36);
    });
  }

  public playSurgeStart(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const chord = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66];
    chord.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i < 2 ? 'triangle' : 'sine';
      const s = t + i * 0.032;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.075, s + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.78);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.8);
    });
  }

  public playMelt(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(1480, t + 0.14);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  public playChillHit(haloSaved: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = haloSaved ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(haloSaved ? 520 : 196, t);
    osc.frequency.exponentialRampToValueAtTime(haloSaved ? 200 : 72, t + 0.28);
    filter.type = 'lowpass';
    filter.frequency.value = haloSaved ? 1100 : 420;
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.34);
  }

  public playRunEnd(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const t = ctx.currentTime;
    [587.33, 493.88, 440.0, 293.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const s = t + i * 0.14;
      osc.frequency.setValueAtTime(f, s);
      gain.gain.setValueAtTime(0.001, s);
      gain.gain.linearRampToValueAtTime(0.1, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, s + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.52);
    });
  }
}

export const solsticeAudio = new SolsticeAudioSynth();
