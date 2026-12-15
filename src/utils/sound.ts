// Web Audio API Chess Sound Synthesizer (Zero external .mp3 dependencies)
// Supports Wood (Classic Staunton acoustic) and Modern (Digital Crisp & Synth) sound packs
// with real-time master volume control and checkmate flourishes.

import type { SoundPackKey } from '../types/chessApp';

export class ChessSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private volume = 0.8; // 0.0 to 1.0
  private soundPack: SoundPackKey = 'wood';

  private getContext(): AudioContext | null {
    if (this.muted || this.volume <= 0 || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  public getVolume(): number {
    return this.volume;
  }

  public setSoundPack(pack: SoundPackKey): void {
    this.soundPack = pack;
  }

  public getSoundPack(): SoundPackKey {
    return this.soundPack;
  }

  private effectiveGain(peak: number): number {
    return Math.max(0.0001, peak * this.volume);
  }

  // --- Wood Sound Pack Generators ---
  private playWoodTap(pitchHz: number, duration: number, gainPeak: number, noiseAmount: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const peak = this.effectiveGain(gainPeak);

    // Resonant wood body oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitchHz, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(45, pitchHz * 0.42), now + duration);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(peak, now + 0.004);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);

    // Crisp transient click via short filtered noise burst
    if (noiseAmount > 0) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.025);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, now);
      filter.Q.setValueAtTime(1.6, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(this.effectiveGain(noiseAmount), now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }
  }

  // --- Modern Sound Pack Generators ---
  private playModernSnap(freq: number, duration: number, gainPeak: number, clickGain: number): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const peak = this.effectiveGain(gainPeak);

    // Modern body drop (sine with fast pitch drop for clean pop)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.32), now + duration);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(peak, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);

    // Modern tactile transient click (high-frequency crisp snap)
    if (clickGain > 0) {
      const clickLen = 0.014;
      const bufferSize = Math.floor(ctx.sampleRate * clickLen);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2800, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(this.effectiveGain(clickGain), now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + clickLen);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }
  }

  // --- Playback Handlers Routed by Active Sound Pack ---

  public playMove(): void {
    if (this.soundPack === 'modern') {
      this.playModernSnap(620, 0.038, 0.28, 0.2);
    } else {
      this.playWoodTap(230, 0.075, 0.24, 0.16);
    }
  }

  public playCapture(): void {
    if (this.soundPack === 'modern') {
      // Punchy modern strike with secondary tactile tap
      this.playModernSnap(260, 0.055, 0.38, 0.34);
      setTimeout(() => {
        this.playModernSnap(420, 0.03, 0.16, 0.14);
      }, 20);
    } else {
      this.playWoodTap(165, 0.095, 0.34, 0.32);
      setTimeout(() => {
        this.playWoodTap(310, 0.045, 0.12, 0.14);
      }, 18);
    }
  }

  public playCheck(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundPack === 'modern') {
      // Modern dual digital bell pips
      [932.33, 1244.5].forEach((freq, idx) => {
        const t = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.18), t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    } else {
      this.playWoodTap(245, 0.08, 0.22, 0.16);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.effectiveGain(0.14), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  }

  public playCheckmate(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundPack === 'modern') {
      // Modern triumphant synth chord fanfare
      this.playModernSnap(220, 0.06, 0.35, 0.3);
      const chord = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      chord.forEach((freq, idx) => {
        const t = now + 0.02 + idx * 0.035;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.16), t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.75);
      });
    } else {
      // Heavy wood impact followed by rich majestic royal cadence (Eb3 -> G3 -> Bb3 -> Eb4)
      this.playWoodTap(140, 0.11, 0.36, 0.34);
      const chord = [155.56, 196.0, 233.08, 311.13];
      chord.forEach((freq, idx) => {
        const t = now + 0.03 + idx * 0.04;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.15), t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
      });
    }
  }

  public playGameOver(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundPack === 'modern') {
      [440, 554.37, 659.25].forEach((freq, idx) => {
        const t = now + idx * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.14), t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    } else {
      [392, 493.88, 587.33].forEach((freq, idx) => {
        const t = now + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.14), t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
  }

  public playCastle(): void {
    if (this.soundPack === 'modern') {
      this.playModernSnap(440, 0.035, 0.24, 0.16);
      setTimeout(() => {
        this.playModernSnap(580, 0.035, 0.24, 0.16);
      }, 70);
    } else {
      this.playWoodTap(220, 0.07, 0.22, 0.15);
      setTimeout(() => {
        this.playWoodTap(265, 0.07, 0.22, 0.15);
      }, 85);
    }
  }

  public playPromote(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (this.soundPack === 'modern') {
      [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, idx) => {
        const t = now + idx * 0.032;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.12), t + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    } else {
      [440, 554.37, 659.25].forEach((freq, idx) => {
        const t = now + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(this.effectiveGain(0.12), t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.15);
      });
    }
  }
}

export const soundFX = new ChessSoundEngine();
