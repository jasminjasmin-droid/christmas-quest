// Procedural Web Audio API sound & festive music box engine (zero external asset failures)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicMuted = false;
  private sfxMuted = false;
  private musicTimer: number | null = null;
  private noteIndex = 0;
  private started = false;

  // Original cozy North Pole celesta + bass melody (MIDI notes)
  private melody: Array<{ note: number; dur: number; bass?: number }> = [
    { note: 76, dur: 0.36, bass: 52 }, // E5
    { note: 79, dur: 0.36 },           // G5
    { note: 84, dur: 0.72, bass: 60 }, // C6
    { note: 83, dur: 0.36 },           // B5
    { note: 79, dur: 0.36 },           // G5
    { note: 76, dur: 0.72, bass: 57 }, // E5
    { note: 74, dur: 0.36 },           // D5
    { note: 76, dur: 0.36 },           // E5
    { note: 79, dur: 0.72, bass: 55 }, // G5
    { note: 74, dur: 0.72 },           // D5
    { note: 72, dur: 0.36, bass: 53 }, // C5
    { note: 76, dur: 0.36 },           // E5
    { note: 79, dur: 0.72, bass: 55 }, // G5
    { note: 81, dur: 0.36 },           // A5
    { note: 79, dur: 0.36 },           // G5
    { note: 76, dur: 0.72, bass: 52 }, // E5
    { note: 74, dur: 0.36 },           // D5
    { note: 72, dur: 0.36 },           // C5
    { note: 74, dur: 1.08, bass: 55 }, // D5
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  public initOnGesture() {
    if (this.started) {
      this.ensureContext();
      return;
    }
    this.started = true;
    this.ensureContext();
    if (!this.musicMuted) {
      this.startMusicLoop();
    }
  }

  public setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    if (muted) {
      this.stopMusicLoop();
    } else if (this.started) {
      this.ensureContext();
      this.startMusicLoop();
    }
  }

  public setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || this.musicMuted) return;
    const step = () => {
      if (this.musicMuted) {
        this.musicTimer = null;
        return;
      }
      const item = this.melody[this.noteIndex % this.melody.length];
      this.noteIndex++;
      this.playCelestaNote(item.note, item.dur, 0.045);
      if (item.bass) {
        this.playWarmPad(item.bass, item.dur * 1.8, 0.025);
      }
      this.musicTimer = window.setTimeout(step, item.dur * 1000);
    };
    this.musicTimer = window.setTimeout(step, 180);
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playCelestaNote(midi: number, duration: number, volume: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(this.midiToFreq(midi), now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(this.midiToFreq(midi + 12), now);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.25);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.28);
    harmonic.stop(now + duration + 0.28);
  }

  private playWarmPad(midi: number, duration: number, volume: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.midiToFreq(midi), now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playTone(
    freq: number,
    duration = 0.16,
    type: OscillatorType = 'sine',
    volume = 0.12,
    slideTo?: number
  ) {
    if (this.sfxMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCatch(combo = 1) {
    const pitch = 580 + Math.min(combo, 12) * 38;
    this.playTone(pitch, 0.12, 'triangle', 0.11, pitch * 1.25);
  }

  public playCoalHit() {
    this.playTone(150, 0.25, 'sawtooth', 0.14, 65);
  }

  public playJump() {
    this.playTone(320, 0.16, 'sine', 0.1, 640);
  }

  public playCardFlip() {
    this.playTone(460, 0.08, 'triangle', 0.08, 620);
  }

  public playMatch() {
    this.playTone(587.33, 0.12, 'sine', 0.1);
    setTimeout(() => this.playTone(880, 0.22, 'triangle', 0.11), 70);
  }

  public playClick() {
    this.playTone(720, 0.05, 'sine', 0.06, 860);
  }

  public playUnlock() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.28, 'triangle', 0.11), idx * 80);
    });
  }

  public playStarFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.42, 'sine', 0.13), idx * 95);
    });
  }

  public playSantaHoHo() {
    [220, 261.6, 220].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.18, 'triangle', 0.12, f * 1.15), idx * 140);
    });
  }

  public playSecretChime() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.35, 'sine', 0.11), idx * 65);
    });
  }
}

export const soundEngine = new SoundEngine();
