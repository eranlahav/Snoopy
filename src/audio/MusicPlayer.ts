import { AudioManager } from './AudioManager';
import { NOTE_FREQUENCIES, ENTERTAINER_MELODY } from './MusicData';

interface Note {
  frequency: number;
  duration: number;
}

/**
 * MusicPlayer - plays chiptune melody using individual short notes
 * Each note is a separate oscillator that stops cleanly
 * More reliable than persistent oscillator approach
 */
export class MusicPlayer {
  private audio: AudioManager;
  private sequence: Note[] = [];
  private currentNoteIndex = 0;
  private isPlaying = false;
  private speedMultiplier = 1.0;
  private _timeoutId: number | null = null; // Stored for potential cleanup
  private masterGain: GainNode | null = null;

  constructor() {
    this.audio = AudioManager.getInstance();
    this.loadMelody();
  }

  private loadMelody(): void {
    this.sequence = ENTERTAINER_MELODY.map(([note, duration]) => ({
      frequency: NOTE_FREQUENCIES[note],
      duration
    }));
  }

  async start(): Promise<void> {
    if (this.isPlaying) return;
    this.isPlaying = true;

    try {
      // Ensure context is ready
      const ok = await this.audio.ensureContext();
      if (!ok) {
        console.warn('Audio not available for music');
        this.scheduleRetry(2000);
        return;
      }

      // Create master gain for music volume control
      const ctx = this.audio.context;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.2; // Music quieter than SFX
      this.masterGain.connect(this.audio.output);

      this.playNextNote();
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

  private playNextNote(): void {
    if (!this.isPlaying) return;

    try {
      const ctx = this.audio.context;

      // Check context state
      if (ctx.state !== 'running') {
        this.audio.ensureContext().then(() => {
          if (this.isPlaying) {
            this._timeoutId = window.setTimeout(() => this.playNextNote(), 500);
          }
        });
        return;
      }

      if (!this.masterGain) {
        this.masterGain = ctx.createGain();
        this.masterGain.gain.value = 0.2;
        this.masterGain.connect(this.audio.output);
      }

      const note = this.sequence[this.currentNoteIndex];
      const scaledDuration = note.duration / this.speedMultiplier;
      const now = ctx.currentTime;

      // Create a new oscillator for this note
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = note.frequency;

      // Note envelope
      const noteGain = ctx.createGain();
      noteGain.gain.setValueAtTime(0.3, now);
      noteGain.gain.exponentialRampToValueAtTime(0.1, now + scaledDuration * 0.6);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + scaledDuration * 0.9);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + scaledDuration);

      // Cleanup
      osc.onended = () => {
        try {
          osc.disconnect();
          noteGain.disconnect();
        } catch { /* ignore */ }
      };

      // Advance to next note
      this.currentNoteIndex = (this.currentNoteIndex + 1) % this.sequence.length;

      // Schedule next note
      this._timeoutId = window.setTimeout(
        () => this.playNextNote(),
        scaledDuration * 1000
      );

    } catch (error) {
      console.warn('Note error:', error);
      // Try again after a delay
      this._timeoutId = window.setTimeout(() => this.playNextNote(), 500);
    }
  }

  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  stop(): void {
    this.isPlaying = false;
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
