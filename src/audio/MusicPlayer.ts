import { AudioManager } from './AudioManager';
import { NOTE_FREQUENCIES, ENTERTAINER_MELODY } from './MusicData';

interface Note {
  frequency: number;
  duration: number;
}

export class MusicPlayer {
  private ctx: AudioContext;
  private masterGain: GainNode;
  private sequence: Note[] = [];
  private currentNoteIndex = 0;
  private nextNoteTime = 0;
  private isPlaying = false;
  private scheduleAheadTime = 0.1; // Schedule 100ms ahead
  private speedMultiplier = 1.0;  // Tempo scaling (higher = faster)

  constructor() {
    const audio = AudioManager.getInstance();
    this.ctx = audio.context;

    // Create dedicated music gain (lower than SFX)
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.25;  // Music quieter than SFX
    this.masterGain.connect(audio.output);

    this.loadMelody();
  }

  private loadMelody(): void {
    this.sequence = ENTERTAINER_MELODY.map(([note, duration]) => ({
      frequency: NOTE_FREQUENCIES[note],
      duration
    }));
  }

  start(): void {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime;
    this.scheduleNotes();
  }

  private scheduleNotes(): void {
    // Schedule notes ahead to prevent gaps
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      const note = this.sequence[this.currentNoteIndex];
      // Scale duration by speed multiplier (higher = faster = shorter notes)
      const scaledDuration = note.duration / this.speedMultiplier;
      this.playNote(note.frequency, this.nextNoteTime, scaledDuration);
      this.nextNoteTime += scaledDuration;

      // Loop back to start when melody ends
      this.currentNoteIndex = (this.currentNoteIndex + 1) % this.sequence.length;
    }

    // Continue scheduling while playing
    // Use setTimeout with 50ms interval instead of requestAnimationFrame
    // to avoid overwhelming the audio system with too many oscillator nodes
    if (this.isPlaying) {
      setTimeout(() => this.scheduleNotes(), 50);
    }
  }

  private playNote(freq: number, time: number, duration: number): void {
    const osc = this.ctx.createOscillator();
    osc.type = 'square';  // Classic chiptune square wave
    osc.frequency.setValueAtTime(freq, time);

    const noteGain = this.ctx.createGain();
    // Quick attack, slight decay for note separation
    noteGain.gain.setValueAtTime(0.3, time);
    noteGain.gain.linearRampToValueAtTime(0.1, time + duration * 0.8);
    noteGain.gain.linearRampToValueAtTime(0, time + duration);

    osc.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  /**
   * Set tempo speed multiplier
   * @param multiplier Speed factor (1.0 = normal, 1.1 = 10% faster, etc.)
   */
  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  // CRITICAL: No stop method for death - music NEVER stops during gameplay
  // The only way music stops is if the page is closed
}
