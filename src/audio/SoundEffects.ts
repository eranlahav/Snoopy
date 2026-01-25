import { AudioManager } from './AudioManager';
import { AUDIO } from '../constants';

/**
 * Play jump sound - rising triangle wave sweep
 * C64-style "bloop" sound when jumping
 */
export function playJumpSound(): void {
  const audio = AudioManager.getInstance();
  if (!audio.isReady) return;

  const ctx = audio.context;
  const now = ctx.currentTime;

  // Create triangle wave oscillator
  const oscillator = ctx.createOscillator();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(AUDIO.JUMP_START_FREQ, now);
  oscillator.frequency.linearRampToValueAtTime(AUDIO.JUMP_END_FREQ, now + 0.2);

  // Create gain envelope
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.3, now);
  gainNode.gain.linearRampToValueAtTime(0, now + AUDIO.JUMP_DURATION);

  // Connect: oscillator -> gain -> master output
  oscillator.connect(gainNode);
  gainNode.connect(audio.output);

  // Start and stop with timing
  oscillator.start(now);
  oscillator.stop(now + AUDIO.JUMP_DURATION);
}

/**
 * Play walk sound - short white noise burst
 * Scratchy footstep synced to animation frame change
 */
export function playWalkSound(): void {
  const audio = AudioManager.getInstance();
  if (!audio.isReady) return;

  const ctx = audio.context;
  const now = ctx.currentTime;

  // Create buffer source using pre-generated noise
  const source = ctx.createBufferSource();
  source.buffer = audio.noise;

  // Create gain envelope - quick burst
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.15, now);
  gainNode.gain.linearRampToValueAtTime(0, now + AUDIO.WALK_DURATION);

  // Connect: source -> gain -> master output
  source.connect(gainNode);
  gainNode.connect(audio.output);

  // Start immediately
  source.start(now);
}

/**
 * Play death sound - low square wave buzz + noise crunch
 * Harsh sound combining buzz and texture
 */
export function playDeathSound(): void {
  const audio = AudioManager.getInstance();
  if (!audio.isReady) return;

  const ctx = audio.context;
  const now = ctx.currentTime;

  // === Square wave buzz (low frequency) ===
  const oscillator = ctx.createOscillator();
  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(AUDIO.DEATH_FREQ, now);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.3, now);
  oscGain.gain.linearRampToValueAtTime(0, now + AUDIO.DEATH_DURATION);

  oscillator.connect(oscGain);
  oscGain.connect(audio.output);

  oscillator.start(now);
  oscillator.stop(now + AUDIO.DEATH_DURATION);

  // === Noise crunch (texture layer) ===
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = audio.noise;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.2, now);
  noiseGain.gain.linearRampToValueAtTime(0, now + 0.15);

  noiseSource.connect(noiseGain);
  noiseGain.connect(audio.output);

  noiseSource.start(now);
}
