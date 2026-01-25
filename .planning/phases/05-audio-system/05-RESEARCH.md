# Phase 5: Audio System - Research

**Researched:** 2026-01-25
**Domain:** Web Audio API, Chiptune Synthesis, Procedural Sound Effects
**Confidence:** HIGH

## Summary

Phase 5 implements the complete audio system for the Snoopy C64 recreation using the Web Audio API. All audio is synthesized programmatically - no external audio files. This matches the original C64's SID chip approach where sounds were generated from oscillators and noise.

The core challenges are:

1. **Background Music** - Programmatically generate "The Entertainer" chiptune melody that loops continuously and does NOT restart on death
2. **Sound Effects** - Synthesize jump (rising bloop), walk (white noise bursts), and death (harsh buzz) sounds
3. **Autoplay Policy** - Handle browser restrictions that block audio until user interaction

Key findings:
1. **Web Audio API is the standard** - Native browser API, no external libraries needed
2. **AudioContext state management is critical** - Must handle "suspended" state from autoplay policy
3. **OscillatorNode + GainNode pattern** - Standard for synthesized sounds with envelopes
4. **AudioBuffer for white noise** - Fill buffer with random samples for noise-based effects
5. **Music continues through death** - Keep single background music AudioBufferSourceNode looping

**Primary recommendation:** Create an `AudioManager` singleton that initializes AudioContext on first user interaction, manages background music playback, and exposes methods for triggering one-shot sound effects.

## Standard Stack

This phase uses the native Web Audio API. No external libraries needed.

### Core (Browser Native)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Web Audio API | Browser | Audio synthesis | Native, no dependencies, full control |
| AudioContext | - | Audio processing graph | Entry point for all Web Audio |
| OscillatorNode | - | Tone generation | Standard for synthesized sounds |
| GainNode | - | Volume/envelope control | Essential for shaping sounds |
| AudioBufferSourceNode | - | Noise/sample playback | For white noise walk sound |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| AudioParam | - | Parameter automation | Frequency sweeps, envelopes |
| AudioBuffer | - | Raw audio data | Programmatic noise generation |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Web Audio API | Howler.js | Adds dependency for simpler API; overkill for synthesis |
| Web Audio API | Tone.js | Great for music but heavy; we need simple patterns |
| Custom music loop | Pre-recorded MP3 | Would require asset files; synthesis matches C64 aesthetic |

**Installation:**
```bash
# No new packages needed - Web Audio API is native
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── audio/
│   ├── AudioManager.ts      # Singleton: context, initialization, state
│   ├── SoundEffects.ts      # Jump, walk, death sound generators
│   └── MusicPlayer.ts       # The Entertainer melody playback
├── constants.ts             # EXTEND: Add audio constants
└── main.ts                  # MODIFY: Initialize audio on user interaction
```

### Pattern 1: AudioContext Singleton with Lazy Initialization

**What:** Create AudioContext only once, on first user interaction
**When to use:** Any web audio application to comply with autoplay policy
**Example:**
```typescript
// Source: MDN Web Audio API documentation
class AudioManager {
  private static instance: AudioManager;
  private audioContext: AudioContext | null = null;
  private initialized = false;

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Must be called from a user gesture (click/keydown)
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    this.audioContext = new AudioContext();

    // Handle autoplay policy - resume if suspended
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    this.initialized = true;
    console.log('Audio initialized');
  }

  get context(): AudioContext {
    if (!this.audioContext) {
      throw new Error('AudioManager not initialized. Call initialize() first.');
    }
    return this.audioContext;
  }

  get isInitialized(): boolean {
    return this.initialized;
  }
}
```

### Pattern 2: Synthesized Sound Effect with Envelope

**What:** Create oscillator with attack/decay envelope for one-shot sounds
**When to use:** Jump bloop, death buzz - any pitched synthesized sound
**Example:**
```typescript
// Source: MDN OscillatorNode, GainNode, AudioParam documentation
function playJumpSound(ctx: AudioContext): void {
  const now = ctx.currentTime;

  // Create oscillator for tone
  const osc = ctx.createOscillator();
  osc.type = 'triangle'; // Softer than square for bloop sound

  // Frequency sweep: 400Hz -> 800Hz over 0.2 seconds
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.linearRampToValueAtTime(800, now + 0.2);

  // Create gain envelope
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.25);

  // Connect and play
  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.25);
}
```

### Pattern 3: White Noise from AudioBuffer

**What:** Create AudioBuffer filled with random samples for noise effects
**When to use:** Walk sound (scratchy white noise bursts)
**Example:**
```typescript
// Source: MDN AudioBuffer, createBuffer documentation
function createWhiteNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const bufferSize = sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
  const output = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    // Random values between -1 and 1
    output[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

function playWalkSound(ctx: AudioContext, noiseBuffer: AudioBuffer): void {
  const now = ctx.currentTime;

  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;

  const gain = ctx.createGain();
  // Short burst with quick fade
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.05);

  source.connect(gain);
  gain.connect(ctx.destination);

  source.start(now);
  source.stop(now + 0.05);
}
```

### Pattern 4: Looping Music with Note Sequencer

**What:** Play notes in sequence at specified intervals, loop when complete
**When to use:** Background music ("The Entertainer")
**Example:**
```typescript
// Source: Derived from Web Audio API scheduling patterns
interface Note {
  frequency: number;
  duration: number;
}

// Note frequencies (Hz)
const NOTES: Record<string, number> = {
  'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61,
  'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'B3': 246.94,
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
  'G4': 392.00, 'A4': 440.00, 'B4': 493.88
};

class MusicPlayer {
  private ctx: AudioContext;
  private sequence: Note[] = [];
  private currentNoteIndex = 0;
  private nextNoteTime = 0;
  private isPlaying = false;
  private masterGain: GainNode;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(ctx.destination);
    this.loadMelody();
  }

  private loadMelody(): void {
    // "The Entertainer" opening phrase
    // Format: (note, duration in seconds)
    const melody: [string, number][] = [
      ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
      ['B3', 0.15], ['G3', 0.15], ['D4', 0.15], ['E4', 0.15],
      ['C4', 0.15], ['A3', 0.3], ['B3', 0.15], ['G3', 0.15],
      ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
      ['B3', 0.15], ['A3', 0.15], ['Ab3', 0.15], ['G3', 0.4]
    ];

    this.sequence = melody.map(([note, duration]) => ({
      frequency: NOTES[note],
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
    // Schedule ahead to avoid gaps
    const scheduleAheadTime = 0.1; // seconds

    while (this.nextNoteTime < this.ctx.currentTime + scheduleAheadTime) {
      const note = this.sequence[this.currentNoteIndex];
      this.playNote(note.frequency, this.nextNoteTime, note.duration);
      this.nextNoteTime += note.duration;
      this.currentNoteIndex = (this.currentNoteIndex + 1) % this.sequence.length;
    }

    if (this.isPlaying) {
      requestAnimationFrame(() => this.scheduleNotes());
    }
  }

  private playNote(freq: number, time: number, duration: number): void {
    const osc = this.ctx.createOscillator();
    osc.type = 'square'; // Classic chiptune square wave
    osc.frequency.setValueAtTime(freq, time);

    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.3, time);
    noteGain.gain.linearRampToValueAtTime(0, time + duration * 0.9);

    osc.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + duration);
  }

  // Music continues through death - just keep playing
  // No stop/restart needed for death sequence
}
```

### Pattern 5: First User Interaction Handler

**What:** Initialize audio on first click/keypress to satisfy autoplay policy
**When to use:** Game initialization
**Example:**
```typescript
// Source: MDN AudioContext state, resume documentation
let audioInitialized = false;

function initAudioOnUserInteraction(): void {
  if (audioInitialized) return;

  const handleInteraction = async () => {
    await AudioManager.getInstance().initialize();
    audioInitialized = true;

    // Start background music
    MusicPlayer.getInstance().start();

    // Remove listeners after first interaction
    document.removeEventListener('click', handleInteraction);
    document.removeEventListener('keydown', handleInteraction);
  };

  document.addEventListener('click', handleInteraction);
  document.addEventListener('keydown', handleInteraction);
}
```

### Anti-Patterns to Avoid

- **Creating new AudioContext for each sound:** Expensive, leaks resources. Use singleton.
- **Calling resume() without user gesture:** Will fail silently. Always triggered by click/keydown.
- **Starting oscillator multiple times:** OscillatorNode can only start once. Create new for each sound.
- **Not stopping oscillators:** Memory leak. Always call stop() after scheduled duration.
- **Restarting music on death:** Per requirements, music should NOT restart. Keep looping.
- **Blocking main thread with audio:** Use scheduling (ctx.currentTime) not setTimeout.

## Don't Hand-Roll

Problems with established Web Audio API solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Tone synthesis | Custom waveform math | OscillatorNode | Browser-optimized, handles sample rate |
| Volume control | Manual sample multiplication | GainNode | Hardware-accelerated, glitch-free |
| Frequency sweep | Manual frequency updates | AudioParam.linearRampToValueAtTime | Sample-accurate, no clicks |
| White noise | Pre-recorded file | AudioBuffer with Math.random() | Smaller, more authentic to C64 |
| Timing | setTimeout/setInterval | AudioContext.currentTime scheduling | Sub-millisecond accuracy |

**Key insight:** The Web Audio API is specifically designed for synthesized audio. Every pattern needed for C64-style chiptune already has a native solution.

## Common Pitfalls

### Pitfall 1: AudioContext Created Before User Interaction
**What goes wrong:** Audio doesn't play, context stays "suspended"
**Why it happens:** Browser autoplay policy blocks audio without user gesture
**How to avoid:** Create AudioContext ONLY in click/keydown handler, call resume()
**Warning signs:** audioContext.state === 'suspended', no sound despite code running

### Pitfall 2: Music Restarts on Death
**What goes wrong:** Music jumps back to beginning when player dies
**Why it happens:** Incorrectly stopping/restarting music in death handler
**How to avoid:** Music player is completely independent of death sequence; never call stop()
**Warning signs:** Jarring audio reset on each death, different from original C64

### Pitfall 3: OscillatorNode Reuse Attempt
**What goes wrong:** Error thrown, sound doesn't play
**Why it happens:** Trying to call start() twice on same oscillator
**How to avoid:** Create new OscillatorNode for each sound instance
**Warning signs:** "InvalidStateError: Cannot call start more than once"

### Pitfall 4: Audio Clicks/Pops
**What goes wrong:** Audible click at start/end of sounds
**Why it happens:** Abrupt volume changes (0 to 1 instantly)
**How to avoid:** Use gain envelope with short attack/release (5-10ms)
**Warning signs:** Sharp click sounds especially on lower frequency notes

### Pitfall 5: Walk Sound Overlaps
**What goes wrong:** Walk sounds pile up creating distorted noise
**Why it happens:** Triggering new walk sound every frame instead of synced to animation
**How to avoid:** Sync walk sound to animation frame changes (every ~8 frames)
**Warning signs:** Continuous harsh noise when walking instead of "shh-shh-shh"

### Pitfall 6: Music Timing Drift
**What goes wrong:** Notes become desynchronized, tempo unstable
**Why it happens:** Using setTimeout for scheduling instead of ctx.currentTime
**How to avoid:** Schedule notes ahead using AudioContext.currentTime
**Warning signs:** Music speeds up/slows down, notes cut off

### Pitfall 7: AudioContext Not Resumed After Tab Switch
**What goes wrong:** Audio stops working after returning to tab
**Why it happens:** Browser may suspend context when tab is backgrounded
**How to avoid:** Check audioContext.state on visibility change, call resume()
**Warning signs:** Silent game after alt-tabbing away and back

## Code Examples

Verified patterns from official MDN documentation:

### Complete AudioManager Implementation
```typescript
// Source: MDN Web Audio API, AudioContext documentation
export class AudioManager {
  private static instance: AudioManager;
  private audioContext: AudioContext | null = null;
  private initialized = false;
  private noiseBuffer: AudioBuffer | null = null;
  private masterGain: GainNode | null = null;

  private constructor() {}

  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    this.audioContext = new AudioContext();

    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    // Create master gain for overall volume
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.audioContext.destination);

    // Pre-generate noise buffer for walk sounds
    this.noiseBuffer = this.createNoiseBuffer(0.05);

    this.initialized = true;
  }

  private createNoiseBuffer(duration: number): AudioBuffer {
    const ctx = this.audioContext!;
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    return buffer;
  }

  get context(): AudioContext {
    if (!this.audioContext) {
      throw new Error('AudioManager not initialized');
    }
    return this.audioContext;
  }

  get output(): GainNode {
    if (!this.masterGain) {
      throw new Error('AudioManager not initialized');
    }
    return this.masterGain;
  }

  get noise(): AudioBuffer {
    if (!this.noiseBuffer) {
      throw new Error('AudioManager not initialized');
    }
    return this.noiseBuffer;
  }

  get isReady(): boolean {
    return this.initialized;
  }
}
```

### Jump Sound Implementation
```typescript
// Source: Game Report.md audio specs, MDN AudioParam documentation
// "Rising 'Bloop!' - Triangle wave, 400Hz -> 800Hz over 0.2s"

export function playJumpSound(): void {
  const audio = AudioManager.getInstance();
  if (!audio.isReady) return;

  const ctx = audio.context;
  const now = ctx.currentTime;

  // Triangle wave oscillator
  const osc = ctx.createOscillator();
  osc.type = 'triangle';

  // Frequency sweep from 400Hz to 800Hz
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.linearRampToValueAtTime(800, now + 0.2);

  // Gain envelope: quick attack, moderate decay
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.25);

  // Connect and play
  osc.connect(gain);
  gain.connect(audio.output);

  osc.start(now);
  osc.stop(now + 0.25);
}
```

### Walk Sound Implementation
```typescript
// Source: Game Report.md "rapid scratchy shh-shh-shh white noise"
// Trigger every ~8 frames of animation (every walk frame change)

export function playWalkSound(): void {
  const audio = AudioManager.getInstance();
  if (!audio.isReady) return;

  const ctx = audio.context;
  const now = ctx.currentTime;

  // Play short burst of white noise
  const source = ctx.createBufferSource();
  source.buffer = audio.noise;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.linearRampToValueAtTime(0, now + 0.05);

  source.connect(gain);
  gain.connect(audio.output);

  source.start(now);
  source.stop(now + 0.05);
}
```

### Death Sound Implementation
```typescript
// Source: Game Report.md "harsh low-pitch buzz/crunch"

export function playDeathSound(): void {
  const audio = AudioManager.getInstance();
  if (!audio.isReady) return;

  const ctx = audio.context;
  const now = ctx.currentTime;

  // Low frequency buzz using square wave
  const osc = ctx.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(80, now); // Low pitch

  // Add noise for "crunch" texture
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = audio.noise;

  // Gain envelope
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.3, now);
  oscGain.gain.linearRampToValueAtTime(0, now + 0.3);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.2, now);
  noiseGain.gain.linearRampToValueAtTime(0, now + 0.15);

  // Connect
  osc.connect(oscGain);
  oscGain.connect(audio.output);

  noiseSource.connect(noiseGain);
  noiseGain.connect(audio.output);

  osc.start(now);
  osc.stop(now + 0.3);
  noiseSource.start(now);
  noiseSource.stop(now + 0.15);
}
```

### The Entertainer Music Data
```typescript
// Source: Assets.md note frequency data
// "The Entertainer" by Scott Joplin - opening phrase

export const NOTE_FREQUENCIES: Record<string, number> = {
  'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61,
  'G3': 196.00, 'Ab3': 207.65, 'A3': 220.00, 'B3': 246.94,
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
  'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25
};

// Melody data: [noteName, durationInSeconds]
export const ENTERTAINER_MELODY: [string, number][] = [
  ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
  ['B3', 0.15], ['G3', 0.15], ['D4', 0.15], ['E4', 0.15],
  ['C4', 0.15], ['A3', 0.3], ['B3', 0.15], ['G3', 0.15],
  ['D4', 0.15], ['E4', 0.15], ['C4', 0.15], ['A3', 0.3],
  ['B3', 0.15], ['A3', 0.15], ['Ab3', 0.15], ['G3', 0.4]
  // Extended melody would continue here for full loop
];
```

### Autoplay Policy Handler
```typescript
// Source: MDN AudioContext.state, resume documentation

export function setupAudioInitialization(): void {
  let initialized = false;

  const initAudio = async () => {
    if (initialized) return;

    await AudioManager.getInstance().initialize();

    // Start background music immediately
    const music = new MusicPlayer(AudioManager.getInstance().context);
    music.start();

    initialized = true;
    console.log('Audio system active');

    // Clean up listeners
    document.removeEventListener('click', initAudio);
    document.removeEventListener('keydown', initAudio);
  };

  // Listen for first interaction
  document.addEventListener('click', initAudio);
  document.addEventListener('keydown', initAudio);
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `<audio>` element | Web Audio API | 2015+ | Full synthesis control |
| ScriptProcessorNode | AudioWorklet | 2018 | Better performance (not needed here) |
| No autoplay handling | Must check context.state | 2018 | Required for Chrome, Safari, Firefox |
| Flash for sound | Pure JavaScript | 2020 (Flash death) | No plugin dependencies |

**Deprecated/outdated:**
- ScriptProcessorNode: Deprecated, use AudioWorklet for custom processing
- webkit prefix: AudioContext no longer needs webkit prefix in modern browsers

## Open Questions

Things that couldn't be fully resolved:

1. **Complete "The Entertainer" melody**
   - What we know: Opening phrase provided in Assets.md
   - What's unclear: Full 60-90 second loop of the original
   - Recommendation: Start with provided phrase; extend melody if loop feels too short

2. **Exact walk sound timing**
   - What we know: "Every 8 frames of animation" from Game Report
   - What's unclear: Exact sync point with walk animation frames
   - Recommendation: Trigger on walk frame change in Player animation update

3. **Volume balance between music and SFX**
   - What we know: Both should be audible
   - What's unclear: Original game's exact mix levels
   - Recommendation: Music at 0.3, SFX at 0.3-0.5, tune by ear

4. **Tab visibility handling**
   - What we know: Browser may suspend audio when tab backgrounded
   - What's unclear: Best UX (auto-resume or require interaction)
   - Recommendation: Auto-resume on visibility change if context was running

## Sources

### Primary (HIGH confidence)
- MDN Web Audio API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
- MDN OscillatorNode: https://developer.mozilla.org/en-US/docs/Web/API/OscillatorNode
- MDN AudioParam: https://developer.mozilla.org/en-US/docs/Web/API/AudioParam
- MDN GainNode: https://developer.mozilla.org/en-US/docs/Web/API/GainNode
- MDN AudioBuffer: https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer
- MDN AudioContext.state: https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state
- MDN AudioContext.resume: https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/resume

### Secondary (MEDIUM confidence)
- Game Report.md - Audio specifications (jump, walk, death sounds)
- Assets.md - Note frequency data for "The Entertainer"

### Tertiary (LOW confidence)
- N/A - All claims verified with official documentation

## Metadata

**Confidence breakdown:**
- Web Audio API patterns: HIGH - Official MDN documentation
- Sound effect synthesis: HIGH - Standard oscillator/gain patterns
- Autoplay policy handling: HIGH - Explicit browser documentation
- Music implementation: MEDIUM - Melody data incomplete, pattern solid
- Audio timing sync: MEDIUM - Game Report provides guidance, exact sync to verify

**Research date:** 2026-01-25
**Valid until:** 90+ days (Web Audio API is stable, browser APIs rarely change)

---

## Quick Implementation Reference

For the planner, key implementation points:

### AUD-01: Background Music Loop
```typescript
// Square wave oscillator, note sequencer with timing
// Loop when reaching end of melody
// Master gain ~0.3 for music
```

### AUD-02: Music Does NOT Restart on Death
```typescript
// Music player is independent of game state
// Never call stop() on music during death sequence
// Music continues at current position
```

### AUD-03: Jump Sound
```typescript
// Triangle wave: 400Hz -> 800Hz over 0.2s
// Gain envelope: 0.3 -> 0 over 0.25s
// Trigger in Player.jump() or on JUMP state entry
```

### AUD-04: Walk Sound
```typescript
// White noise AudioBuffer (0.05s duration)
// Short burst on walk frame change
// Gain: 0.15 -> 0 over 0.05s
```

### AUD-05: Death Sound
```typescript
// Square wave at 80Hz (low buzz)
// Plus white noise burst (crunch)
// Duration ~0.3s
// Trigger at start of death sequence
```

### AUD-06: Autoplay Policy
```typescript
// Create AudioContext ONLY in user gesture handler
// Check context.state === 'suspended', call resume()
// Add listeners for both 'click' and 'keydown'
// Remove listeners after first successful init
```
