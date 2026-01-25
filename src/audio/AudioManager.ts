import { AUDIO } from '../constants';

/**
 * AudioManager singleton - manages Web Audio API context and resources
 * Uses lazy initialization to comply with browser autoplay policies
 */
export class AudioManager {
  private static instance: AudioManager;

  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private initialized: boolean = false;

  private constructor() {
    // Private constructor for singleton pattern
  }

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Initialize the audio system - must be called after user interaction
   * Creates AudioContext, master gain node, and pre-generated noise buffer
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    // Create AudioContext
    this.audioContext = new AudioContext();

    // Resume if suspended (browser autoplay policy)
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    // Create master gain node
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = AUDIO.MASTER_VOLUME;
    this.masterGain.connect(this.audioContext.destination);

    // Pre-generate noise buffer for walk sounds
    this.noiseBuffer = this.createNoiseBuffer(AUDIO.WALK_DURATION);

    this.initialized = true;
  }

  /**
   * Create a buffer filled with white noise
   * @param duration Duration in seconds
   */
  private createNoiseBuffer(duration: number): AudioBuffer {
    if (!this.audioContext) {
      throw new Error('AudioContext not initialized');
    }

    const sampleRate = this.audioContext.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const buffer = this.audioContext.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    // Fill with random noise samples (-1 to 1)
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    return buffer;
  }

  /**
   * Get the AudioContext (throws if not initialized)
   */
  get context(): AudioContext {
    if (!this.audioContext) {
      throw new Error('AudioManager not initialized - call initialize() first');
    }
    return this.audioContext;
  }

  /**
   * Get the master output node (throws if not initialized)
   */
  get output(): GainNode {
    if (!this.masterGain) {
      throw new Error('AudioManager not initialized - call initialize() first');
    }
    return this.masterGain;
  }

  /**
   * Get the pre-generated noise buffer (throws if not initialized)
   */
  get noise(): AudioBuffer {
    if (!this.noiseBuffer) {
      throw new Error('AudioManager not initialized - call initialize() first');
    }
    return this.noiseBuffer;
  }

  /**
   * Check if the audio system is ready to play sounds
   */
  get isReady(): boolean {
    return this.initialized;
  }
}
