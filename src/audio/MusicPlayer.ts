import { AudioManager } from './AudioManager';
import { NOTE_FREQUENCIES, MELODY_TRACK, BASS_TRACK, STEP_DURATION } from './MusicData';

interface Voice {
  track: string[];
  wave: OscillatorType;
  gain: number;
}

/**
 * MusicPlayer - tracker-style two-voice chiptune player.
 *
 * Both voices advance on a shared 16th-note step clock, so melody and
 * bass stay locked together and loop as one pattern. Each note is a
 * short-lived oscillator that stops cleanly (resilient WebAudio pattern).
 *
 * pause()/resume() preserve the step position - the original C64 game
 * silences music during level-name typing and resumes from where it
 * left off (it never restarts the tune).
 */
export class MusicPlayer {
  private audio: AudioManager;
  private voices: Voice[] = [
    { track: MELODY_TRACK, wave: 'square', gain: 0.22 },
    { track: BASS_TRACK, wave: 'triangle', gain: 0.30 }
  ];
  private stepIndex = 0;
  private isPlaying = false;
  private paused = false;
  private speedMultiplier = 1.0;
  private _timeoutId: number | null = null;
  private masterGain: GainNode | null = null;

  constructor() {
    this.audio = AudioManager.getInstance();
  }

  async start(): Promise<void> {
    if (this.isPlaying) return;
    this.isPlaying = true;

    try {
      const ok = await this.audio.ensureContext();
      if (!ok) {
        console.warn('Audio not available for music');
        this.scheduleRetry(2000);
        return;
      }

      const ctx = this.audio.context;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.2; // Music quieter than SFX
      this.masterGain.connect(this.audio.output);

      if (!this.paused) {
        this.playStep();
      }
    } catch (error) {
      console.warn('Music start failed:', error);
      this.scheduleRetry(2000);
    }
  }

  private scheduleRetry(delayMs: number): void {
    if (!this.isPlaying) return;
    this._timeoutId = window.setTimeout(() => {
      this.isPlaying = false; // Reset so start() works
      this.start();
    }, delayMs);
  }

  /**
   * Count how many '.' sustain cells follow a note to get its
   * full duration in steps (wrapping is not needed - patterns
   * never sustain across the loop boundary).
   */
  private noteDurationSteps(track: string[], index: number): number {
    let steps = 1;
    for (let i = index + 1; i < track.length && track[i] === '.'; i++) {
      steps++;
    }
    return steps;
  }

  private playStep(): void {
    if (!this.isPlaying || this.paused) return;

    try {
      const ctx = this.audio.context;

      if (ctx.state !== 'running') {
        this.audio.ensureContext().then(() => {
          if (this.isPlaying && !this.paused) {
            this._timeoutId = window.setTimeout(() => this.playStep(), 500);
          }
        });
        return;
      }

      if (!this.masterGain) {
        this.masterGain = ctx.createGain();
        this.masterGain.gain.value = 0.2;
        this.masterGain.connect(this.audio.output);
      }

      const scaledStep = STEP_DURATION / this.speedMultiplier;
      const now = ctx.currentTime;

      for (const voice of this.voices) {
        const cell = voice.track[this.stepIndex];
        if (cell === '.' || cell === 'R') continue;

        const frequency = NOTE_FREQUENCIES[cell];
        if (!frequency) continue;

        const durationSteps = this.noteDurationSteps(voice.track, this.stepIndex);
        const duration = durationSteps * scaledStep;

        const osc = ctx.createOscillator();
        osc.type = voice.wave;
        osc.frequency.value = frequency;

        const noteGain = ctx.createGain();
        noteGain.gain.setValueAtTime(voice.gain, now);
        noteGain.gain.exponentialRampToValueAtTime(voice.gain * 0.4, now + duration * 0.7);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.95);

        osc.connect(noteGain);
        noteGain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + duration);

        osc.onended = () => {
          try {
            osc.disconnect();
            noteGain.disconnect();
          } catch { /* ignore */ }
        };
      }

      // Advance shared step clock (both tracks are the same length)
      this.stepIndex = (this.stepIndex + 1) % this.voices[0].track.length;

      this._timeoutId = window.setTimeout(
        () => this.playStep(),
        scaledStep * 1000
      );

    } catch (error) {
      console.warn('Music step error:', error);
      this._timeoutId = window.setTimeout(() => this.playStep(), 500);
    }
  }

  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  /** Silence music but keep position (used during level transitions). */
  pause(): void {
    this.paused = true;
    if (this._timeoutId !== null) {
      window.clearTimeout(this._timeoutId);
      this._timeoutId = null;
    }
  }

  /** Resume from the exact step where pause() left off. */
  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    if (this.isPlaying) {
      this.playStep();
    }
  }

  stop(): void {
    this.isPlaying = false;
    this.paused = false;
    this.stepIndex = 0;
    if (this._timeoutId !== null) {
      window.clearTimeout(this._timeoutId);
      this._timeoutId = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch { /* ignore */ }
      this.masterGain = null;
    }
  }
}
