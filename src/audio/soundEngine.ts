/**
 * Procedural Web Audio API engine for realistic musical instrument notes,
 * metronome percussion, and game feedback sound effects.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  private volume: number = 0.8;
  private meowAudio: HTMLAudioElement | null = null;
  private readonly meowAudioSrc = '/assets/aistudio/kitten_af0dd3f7.mp3';

  constructor() {
    // Initialized on first user interaction to comply with browser autoplay policy
  }

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.isMuted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public getIsMuted() {
    return this.isMuted;
  }

  public getVolume() {
    return this.volume;
  }

  /**
   * Plays a musical pitch using additive synthesis to simulate a warm acoustic piano timbre
   * @param freq Frequency in Hertz (e.g. 261.63 for Middle C)
   * @param duration Duration in seconds
   */
  public playNote(freq: number, duration: number = 0.8) {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const now = this.ctx.currentTime;

      // Primary tone
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      // Warm harmonic overtone (octave higher)
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      // Body fundamental
      const osc3 = this.ctx.createOscillator();
      const gain3 = this.ctx.createGain();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 0.5, now);

      // Attack - Decay - Sustain - Release Envelope
      const attackTime = 0.02;
      const decayTime = Math.min(duration, 0.4);
      const sustainLevel = 0.3;
      const releaseTime = 0.25;

      // Note envelope node
      const noteEnvelope = this.ctx.createGain();
      noteEnvelope.gain.setValueAtTime(0.0001, now);
      noteEnvelope.gain.exponentialRampToValueAtTime(0.65, now + attackTime);
      noteEnvelope.gain.exponentialRampToValueAtTime(sustainLevel * 0.65, now + decayTime);
      noteEnvelope.gain.exponentialRampToValueAtTime(0.0001, now + duration + releaseTime);

      // Soft low-pass filter to sound natural
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(freq * 4.5, 4200), now);
      filter.Q.setValueAtTime(1.2, now);

      // Balances
      gain1.gain.setValueAtTime(0.6, now);
      gain2.gain.setValueAtTime(0.25, now);
      gain3.gain.setValueAtTime(0.15, now);

      osc1.connect(gain1);
      osc2.connect(gain2);
      osc3.connect(gain3);

      gain1.connect(noteEnvelope);
      gain2.connect(noteEnvelope);
      gain3.connect(noteEnvelope);

      noteEnvelope.connect(filter);
      filter.connect(this.masterGain);

      const stopTime = now + duration + releaseTime + 0.05;
      osc1.start(now);
      osc2.start(now);
      osc3.start(now);

      osc1.stop(stopTime);
      osc2.stop(stopTime);
      osc3.stop(stopTime);
    } catch {
      // AudioContext safe catch
    }
  }

  /**
   * Metronome tick sound
   * @param isDownbeat whether this is beat 1 of the measure
   */
  public playMetronomeClick(isDownbeat: boolean = false) {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = isDownbeat ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isDownbeat ? 1200 : 800, now);
      osc.frequency.exponentialRampToValueAtTime(isDownbeat ? 350 : 250, now + 0.04);

      gain.gain.setValueAtTime(isDownbeat ? 0.6 : 0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // AudioContext safe catch
    }
  }

  /**
   * Interactive Drum / Tap sound for rhythm exercises
   */
  public playRhythmHit(rating: 'perfect' | 'good' | 'miss') {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const now = this.ctx.currentTime;

      if (rating === 'perfect') {
        // Crisp high wooden block with pleasant bell overtone
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1046.5, now); // C6 bell
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (rating === 'good') {
        // Standard pleasant snare/click
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now); // C5
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.11);
      } else {
        // Muted wooden knock
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.09);
      }
    } catch {
      // AudioContext safe catch
    }
  }

  /**
   * Game Feedback: Success / Correct
   */
  public playCorrectSound(combo: number = 0) {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const baseFreq = 523.25; // C5
      // Pitch goes up slightly with combo
      const comboMultiplier = 1 + Math.min(combo * 0.08, 0.5);

      const notes = [baseFreq * comboMultiplier, baseFreq * 1.2599 * comboMultiplier]; // Major third
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.playNote(freq, 0.2);
        }, idx * 60);
      });
    } catch {
      // AudioContext safe catch
    }
  }

  /**
   * Game Feedback: Wrong Answer
   */
  public playWrongSound() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(120, now + 0.25);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // AudioContext safe catch
    }
  }

  /**
   * Level Complete / Victory Fanfare
   */
  public playLevelSuccess() {
    const chord = [523.25, 659.25, 783.99, 1046.5]; // C - E - G - C
    chord.forEach((freq, i) => {
      setTimeout(() => {
        this.playNote(freq, 0.4);
      }, i * 90);
    });
  }

  /**
   * Plays the real cute kitten meow audio clip (/assets/aistudio/kitten_af0dd3f7.mp3)
   */
  public playMeow() {
    if (this.isMuted) return;

    try {
      if (!this.meowAudio) {
        this.meowAudio = new Audio(this.meowAudioSrc);
        this.meowAudio.preload = 'auto';
      }
      const clip = this.meowAudio.cloneNode(true) as HTMLAudioElement;
      clip.volume = Math.max(0, Math.min(1, this.volume));
      clip.currentTime = 0;
      const playPromise = clip.play();
      if (playPromise) {
        playPromise.catch(() => {
          this.playSynthesizedMeowFallback();
        });
      }
    } catch {
      this.playSynthesizedMeowFallback();
    }
  }

  /**
   * Fallback synthesized kitten meow if audio playback is unavailable
   */
  private playSynthesizedMeowFallback() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain || this.isMuted) return;

      const now = this.ctx.currentTime;
      const pitchShift = 0.94 + Math.random() * 0.18; // Playful subtle pitch variety
      const dur = 0.44;

      // Vocal source: warm sawtooth + soft triangle harmonic
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';

      // Characteristic kitten meow pitch contour: "Mii-yaaav"
      osc1.frequency.setValueAtTime(520 * pitchShift, now);
      osc1.frequency.exponentialRampToValueAtTime(840 * pitchShift, now + 0.13);
      osc1.frequency.exponentialRampToValueAtTime(760 * pitchShift, now + 0.24);
      osc1.frequency.exponentialRampToValueAtTime(450 * pitchShift, now + dur);

      osc2.frequency.setValueAtTime(520 * pitchShift, now);
      osc2.frequency.exponentialRampToValueAtTime(840 * pitchShift, now + 0.13);
      osc2.frequency.exponentialRampToValueAtTime(760 * pitchShift, now + 0.24);
      osc2.frequency.exponentialRampToValueAtTime(450 * pitchShift, now + dur);

      // Gentle vibrato LFO for organic feline expressiveness
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(6.5, now);
      lfoGain.gain.setValueAtTime(14, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc1.frequency);
      lfoGain.connect(osc2.frequency);

      // Vowel formant filter ("ee" -> "aa" -> "oo")
      const formant1 = this.ctx.createBiquadFilter();
      formant1.type = 'bandpass';
      formant1.Q.setValueAtTime(3.2, now);
      formant1.frequency.setValueAtTime(750 * pitchShift, now);
      formant1.frequency.exponentialRampToValueAtTime(1350 * pitchShift, now + 0.15);
      formant1.frequency.exponentialRampToValueAtTime(680 * pitchShift, now + dur);

      const formant2 = this.ctx.createBiquadFilter();
      formant2.type = 'bandpass';
      formant2.Q.setValueAtTime(4.0, now);
      formant2.frequency.setValueAtTime(2100 * pitchShift, now);
      formant2.frequency.exponentialRampToValueAtTime(1750 * pitchShift, now + 0.18);
      formant2.frequency.exponentialRampToValueAtTime(1150 * pitchShift, now + dur);

      const softLowpass = this.ctx.createBiquadFilter();
      softLowpass.type = 'lowpass';
      softLowpass.frequency.setValueAtTime(3200, now);

      // Smooth vocal amplitude envelope
      const amp = this.ctx.createGain();
      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.exponentialRampToValueAtTime(0.42, now + 0.06);
      amp.gain.setValueAtTime(0.38, now + 0.22);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      const srcGain = this.ctx.createGain();
      srcGain.gain.setValueAtTime(0.55, now);

      osc1.connect(srcGain);
      osc2.connect(srcGain);
      srcGain.connect(formant1);
      srcGain.connect(formant2);
      formant1.connect(softLowpass);
      formant2.connect(softLowpass);
      softLowpass.connect(amp);
      amp.connect(this.masterGain);

      osc1.start(now);
      osc2.start(now);
      lfo.start(now);

      const stopAt = now + dur + 0.04;
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      lfo.stop(stopAt);
    } catch {
      // AudioContext safe catch
    }
  }
}

export const soundEngine = new SoundEngine();
