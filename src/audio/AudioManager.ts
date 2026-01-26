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
  private _muted: boolean = false;
  private _volume: number = AUDIO.MASTER_VOLUME;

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

    try {
      // Create AudioContext
      this.audioContext = new AudioContext();

      // Handle AudioContext errors silently (hardware issues, etc.)
      this.audioContext.addEventListener('error', (e) => {
        console.warn('AudioContext error (handled):', e);
      });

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
    } catch (error) {
      console.error('Failed to initialize audio:', error);
      // Mark as initialized to prevent repeated failed attempts
      this.initialized = true;
    }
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

  /**
   * Check if audio is muted
   */
  get isMuted(): boolean {
    return this._muted;
  }

  /**
   * Set muted state with smooth fade to prevent clicks
   * @param muted Whether to mute audio
   */
  setMuted(muted: boolean): void {
    if (!this.masterGain || !this.audioContext) return;

    this._muted = muted;
    const targetValue = muted ? 0.0001 : this._volume;  // Can't ramp to 0
    this.masterGain.gain.exponentialRampToValueAtTime(
      targetValue,
      this.audioContext.currentTime + 0.05
    );
  }

  /**
   * Toggle mute state
   */
  toggleMute(): void {
    this.setMuted(!this._muted);
  }

  /**
   * Set master volume (0.0001 to 1.0)
   * @param value Volume level
   */
  setVolume(value: number): void {
    // Clamp to valid range (exponentialRamp can't use 0)
    this._volume = Math.max(0.0001, Math.min(1.0, value));

    // Apply immediately if not muted
    if (!this._muted && this.masterGain && this.audioContext) {
      this.masterGain.gain.exponentialRampToValueAtTime(
        this._volume,
        this.audioContext.currentTime + 0.05
      );
    }
  }

  /**
   * Ensure AudioContext is running, recover if needed
   * Call this before any audio operation to handle browser quirks
   */
  async ensureContext(): Promise<boolean> {
    try {
      // If context doesn't exist or is closed, reinitialize
      if (!this.audioContext || this.audioContext.state === 'closed') {
        this.initialized = false;
        this.audioContext = null;
        this.masterGain = null;
        this.noiseBuffer = null;
        await this.initialize();
      }

      // Resume if suspended (common after tab switch or autoplay block)
      if (this.audioContext?.state === 'suspended') {
        await this.audioContext.resume();
      }

      return this.audioContext?.state === 'running';
    } catch (error) {
      console.warn('AudioContext recovery failed:', error);
      return false;
    }
  }
}
