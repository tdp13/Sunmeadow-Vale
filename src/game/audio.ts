import type { Season } from './types';

// Cozy Web Audio API chiptune music & retro SFX engine (100% procedural, no external files!)
class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  private musicMuted = false;
  private sfxMuted = false;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private timer: number | null = null;
  private stepIndex = 0;
  private currentSeason: Season = 'spring';
  private inVillage = false;
  private isFestival = false;
  private playingMusic = false;

  public isMusicMuted() {
    return this.musicMuted;
  }

  public isSfxMuted() {
    return this.sfxMuted;
  }

  public unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicMuted ? 0 : 0.14;
      this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.24;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.playingMusic) {
      this.startMusic();
    }
  }

  public setContext(season: Season, inVillage: boolean, isFestival: boolean) {
    this.currentSeason = season;
    this.inVillage = inVillage;
    this.isFestival = isFestival;
  }

  public toggleMusic(): boolean {
    this.musicMuted = !this.musicMuted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicMuted ? 0 : 0.14, this.ctx.currentTime, 0.05);
    }
    return this.musicMuted;
  }

  public toggleSfx(): boolean {
    this.sfxMuted = !this.sfxMuted;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.24, this.ctx.currentTime, 0.05);
    }
    return this.sfxMuted;
  }

  private startMusic() {
    if (this.playingMusic) return;
    this.playingMusic = true;
    this.scheduleNext();
  }

  public stopMusic() {
    this.playingMusic = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    vol: number,
    target: GainNode,
    delay = 0,
    slideTo?: number,
  ) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private scheduleNext = () => {
    if (!this.playingMusic) return;
    const tempoMs = this.isFestival ? 195 : this.currentSeason === 'winter' ? 275 : this.currentSeason === 'autumn' ? 250 : 225;

    if (this.ctx && this.musicGain && !this.musicMuted && this.ctx.state === 'running') {
      const patterns: Record<Season, { lead: (number | 0)[]; bass: (number | 0)[]; chord: number[] }> = {
        spring: {
          // Cheerful pastoral F major waltz-feel melody
          lead: [65, 0, 69, 72, 74, 0, 72, 69, 70, 0, 69, 65, 67, 0, 69, 0, 72, 0, 74, 77, 76, 0, 72, 69, 67, 0, 70, 69, 65, 0, 0, 0],
          bass: [53, 0, 60, 0, 53, 0, 60, 0, 58, 0, 62, 0, 55, 0, 60, 0, 53, 0, 60, 0, 57, 0, 64, 0, 58, 0, 60, 0, 53, 0, 0, 0],
          chord: [65, 69, 72],
        },
        summer: {
          // Sunny bouncy G major meadow groove
          lead: [67, 71, 74, 0, 76, 0, 74, 71, 72, 0, 71, 69, 67, 0, 74, 0, 79, 0, 76, 74, 71, 0, 72, 74, 69, 0, 71, 69, 67, 0, 0, 0],
          bass: [55, 0, 62, 0, 52, 0, 59, 0, 48, 0, 55, 0, 50, 0, 57, 0, 55, 0, 62, 0, 52, 0, 59, 0, 50, 0, 57, 0, 55, 0, 0, 0],
          chord: [67, 71, 74],
        },
        autumn: {
          // Warm nostalgic D minor / F major music box
          lead: [62, 0, 65, 69, 67, 0, 65, 64, 62, 0, 60, 62, 65, 0, 0, 0, 69, 0, 72, 70, 69, 0, 65, 67, 64, 0, 65, 64, 62, 0, 0, 0],
          bass: [50, 0, 57, 0, 48, 0, 55, 0, 46, 0, 53, 0, 50, 0, 57, 0, 53, 0, 60, 0, 46, 0, 53, 0, 52, 0, 55, 0, 50, 0, 0, 0],
          chord: [62, 65, 69],
        },
        winter: {
          // Twinkling snowy C major celesta lullaby
          lead: [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 71, 0, 72, 0, 0, 0, 77, 0, 76, 0, 74, 0, 72, 0, 69, 0, 71, 0, 72, 0, 0, 0],
          bass: [48, 0, 55, 0, 52, 0, 59, 0, 50, 0, 55, 0, 48, 0, 0, 0, 53, 0, 60, 0, 52, 0, 59, 0, 50, 0, 55, 0, 48, 0, 0, 0],
          chord: [60, 64, 67],
        },
      };

      const p = patterns[this.currentSeason];
      const idx = this.stepIndex % p.lead.length;
      const leadNote = p.lead[idx];
      const bassNote = p.bass[idx];

      if (leadNote > 0) {
        const wave: OscillatorType = this.currentSeason === 'winter' ? 'sine' : this.inVillage ? 'square' : 'triangle';
        const vol = wave === 'square' ? 0.12 : 0.24;
        this.playTone(this.midiToFreq(leadNote + (this.isFestival ? 0 : 0)), tempoMs / 1000 * 1.15, wave, vol, this.musicGain);
        if (this.inVillage && idx % 2 === 0) {
          // Gentle cozy village harmony third!
          this.playTone(this.midiToFreq(leadNote + 4), tempoMs / 1000 * 0.9, 'triangle', 0.08, this.musicGain);
        }
      }

      if (bassNote > 0) {
        this.playTone(this.midiToFreq(bassNote), tempoMs / 1000 * 1.5, 'triangle', 0.22, this.musicGain);
      }

      // Soft twinkling bell arpeggio on festival days or every 8th beat
      if ((this.isFestival && idx % 2 === 0) || idx % 8 === 0) {
        const cNote = p.chord[Math.floor(idx / 2) % p.chord.length] + 12;
        this.playTone(this.midiToFreq(cNote), tempoMs / 1000 * 1.8, 'sine', this.isFestival ? 0.14 : 0.09, this.musicGain);
      }

      this.stepIndex++;
    }

    this.timer = window.setTimeout(this.scheduleNext, tempoMs);
  };

  // --- Retro SFX ---
  public playStep() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(130 + Math.random() * 25, 0.045, 'triangle', 0.08, this.sfxGain);
  }

  public playTill() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(190, 0.09, 'sawtooth', 0.18, this.sfxGain, 0, 82);
  }

  public playWater() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(540, 0.09, 'sine', 0.18, this.sfxGain, 0, 820);
    this.playTone(720, 0.08, 'sine', 0.12, this.sfxGain, 0.05, 480);
  }

  public playPlant() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(320, 0.07, 'triangle', 0.2, this.sfxGain, 0, 480);
  }

  public playHarvest() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(523, 0.08, 'triangle', 0.25, this.sfxGain, 0);
    this.playTone(659, 0.09, 'triangle', 0.25, this.sfxGain, 0.06);
    this.playTone(784, 0.14, 'triangle', 0.22, this.sfxGain, 0.12);
  }

  public playCoin() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(988, 0.07, 'square', 0.11, this.sfxGain, 0);
    this.playTone(1319, 0.18, 'square', 0.11, this.sfxGain, 0.065);
  }

  public playAnimal(type: 'chicken' | 'cow' | 'sheep' | 'duck') {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    if (type === 'chicken') {
      this.playTone(660, 0.06, 'square', 0.08, this.sfxGain, 0, 880);
      this.playTone(580, 0.08, 'square', 0.07, this.sfxGain, 0.07, 460);
    } else if (type === 'duck') {
      this.playTone(420, 0.1, 'sawtooth', 0.1, this.sfxGain, 0, 310);
      this.playTone(410, 0.08, 'sawtooth', 0.09, this.sfxGain, 0.12, 340);
    } else if (type === 'cow') {
      this.playTone(185, 0.28, 'sawtooth', 0.11, this.sfxGain, 0, 145);
    } else {
      this.playTone(390, 0.18, 'triangle', 0.18, this.sfxGain, 0, 320);
      this.playTone(350, 0.12, 'triangle', 0.14, this.sfxGain, 0.1, 300);
    }
  }

  public playHeart() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(587, 0.09, 'sine', 0.18, this.sfxGain, 0);
    this.playTone(880, 0.18, 'sine', 0.18, this.sfxGain, 0.07);
  }

  public playClick() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    this.playTone(520, 0.04, 'triangle', 0.12, this.sfxGain, 0, 380);
  }

  public playCraft() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      this.playTone(n, 0.12, 'triangle', 0.18, this.sfxGain!, i * 0.065);
    });
  }

  public playQuestComplete() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    const notes = [523, 659, 784, 988, 1046];
    notes.forEach((n, i) => {
      this.playTone(n, 0.16, 'square', 0.09, this.sfxGain!, i * 0.075);
    });
  }

  public playNewDay() {
    if (!this.ctx || !this.sfxGain || this.sfxMuted) return;
    // Gentle morning chime
    this.playTone(392, 0.22, 'triangle', 0.2, this.sfxGain, 0);
    this.playTone(494, 0.22, 'triangle', 0.2, this.sfxGain, 0.15);
    this.playTone(587, 0.36, 'triangle', 0.22, this.sfxGain, 0.3);
  }
}

export const audio = new RetroAudioEngine();
