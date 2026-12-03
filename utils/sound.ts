// utils/sound.ts
class ArcadeAudio {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  private init() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  private playTone(freq: number, type: OscillatorType, duration: number, slideTo?: number) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playScore() {
    this.playTone(580, "sine", 0.08, 820);
  }

  playLevelUp() {
    this.playTone(440, "triangle", 0.12, 660);
    setTimeout(() => this.playTone(660, "triangle", 0.18, 880), 110);
  }

  playGameOver() {
    this.playTone(300, "sawtooth", 0.45, 75);
  }
}

export const arcadeAudio = new ArcadeAudio();
