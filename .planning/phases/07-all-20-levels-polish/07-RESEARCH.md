# Phase 7: All 20 Levels + Polish - Research

**Researched:** 2026-01-26
**Domain:** Game content completion, special level effects, game loop-back, quality-of-life features
**Confidence:** HIGH

## Summary

This phase completes the game by adding levels 13-20 with their unique mechanics, implementing the game loop-back system, and adding quality-of-life features. The research domain is primarily in-codebase patterns (extending existing entity system, level data format) combined with standard browser APIs (Fullscreen API, Web Audio tempo control).

The main technical challenges are:
1. **Special Level Effects** - Invisible hazards (level 13), invisible player (level 19), dark background (level 20)
2. **Game Loop-back** - 10% speed increase affecting player, entities, and music tempo
3. **QoL Features** - Pause state, audio mute/volume, fullscreen toggle

The existing codebase provides excellent patterns: DynamicEntity system for new entities, Renderer for background changes, MusicPlayer for tempo adjustments, Input system for new key bindings.

**Primary recommendation:** Extend existing patterns rather than introducing new architecture. Speed multiplier stored in GameStateManager, applied at physics/render time.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Existing codebase | Current | Level system, entities, audio | Already implemented phases 1-6 |
| Fullscreen API | Standard | Toggle fullscreen mode | Native browser API, no dependencies |
| Web Audio API | Standard | Tempo/volume control | Already in use via AudioManager |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Canvas 2D API | Standard | Background color changes | Level 20 dark mode |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Native Fullscreen API | screenfull.js library | Library adds complexity; native API sufficient for modern browsers |
| Speed multiplier constant | Per-entity speed fields | Constant is cleaner, central control |

**Installation:**
```bash
# No new dependencies required
```

## Architecture Patterns

### Recommended Project Structure
```
src/
  data/
    levels.ts          # ADD levels 13-20 definitions
  entities/
    InvisibleHazard.ts # NEW - hazard with no render
    FastProjectile.ts  # NEW - for "CATCH IT" level (if needed)
  systems/
    GameStateManager.ts # MODIFY - add speedMultiplier, loopCount, pauseState
  audio/
    MusicPlayer.ts     # MODIFY - add setTempo method
    AudioManager.ts    # MODIFY - add mute/volume methods
  engine/
    Input.ts           # MODIFY - add pause/mute/fullscreen key bindings
  main.ts              # MODIFY - pause handling, fullscreen, speed application
```

### Pattern 1: Speed Multiplier Application
**What:** Central speed multiplier affects all movement and timing
**When to use:** Any velocity or time-based value in update loops
**Example:**
```typescript
// In GameStateManager
private _speedMultiplier: number = 1.0;
private _loopCount: number = 0;

get speedMultiplier(): number { return this._speedMultiplier; }
get loopCount(): number { return this._loopCount; }

incrementLoop(): void {
  this._loopCount++;
  this._speedMultiplier = 1.0 + (this._loopCount * 0.1); // 10% per loop
}

// Application in Player.update()
this.x += this.velocityX * gameState.speedMultiplier;
this.y += this.velocityY * gameState.speedMultiplier;

// Application in DynamicEntity.update()
this.x += this.speed * gameState.speedMultiplier;
```

### Pattern 2: Conditional Rendering
**What:** Render method skips drawing based on level flags
**When to use:** Invisible hazards (level 13), invisible player (level 19)
**Example:**
```typescript
// Level definition with flags
interface Level {
  // ... existing fields
  hidePlayer?: boolean;      // Level 19: player sprite hidden
  hideHazards?: boolean;     // Level 13: hazard sprites hidden
  darkMode?: boolean;        // Level 20: dark background
}

// In render function
if (!levelManager.currentLevel.hidePlayer && player.isVisible()) {
  renderSprite(ctx, sprite, player.x, player.y);
}

// In StaticHazard.render()
if (!levelManager.currentLevel.hideHazards) {
  // normal render
}
```

### Pattern 3: Pause State Machine
**What:** GameMode extended with PAUSED state
**When to use:** P key toggles pause
**Example:**
```typescript
// Extend GameMode enum
export enum GameMode {
  PLAYING = 'PLAYING',
  LEVEL_TRANSITION = 'LEVEL_TRANSITION',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'  // NEW
}

// In GameStateManager
private _previousMode: GameMode = GameMode.PLAYING;

togglePause(): void {
  if (this._mode === GameMode.PAUSED) {
    this._mode = this._previousMode;
  } else if (this._mode === GameMode.PLAYING) {
    this._previousMode = this._mode;
    this._mode = GameMode.PAUSED;
  }
}
```

### Pattern 4: Fullscreen Toggle
**What:** F key toggles fullscreen using standard API
**When to use:** User presses F key
**Example:**
```typescript
// Source: MDN Web Docs - Fullscreen API
function toggleFullscreen(): void {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(console.error);
  } else {
    document.documentElement.requestFullscreen().catch(console.error);
  }
}

// Key handler
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyF') {
    toggleFullscreen();
  }
});
```

### Anti-Patterns to Avoid
- **Hardcoded speed values:** Use speedMultiplier everywhere, don't duplicate speed in entities
- **Separate pause flags per system:** Single pause state in GameStateManager, check in game loop
- **Direct gain.value changes:** Use exponentialRampToValueAtTime for smooth mute/unmute

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Fullscreen toggle | Custom fullscreen detection | Fullscreen API (document.fullscreenElement) | Browser handles edge cases |
| Audio mute | Disconnect audio nodes | GainNode.gain.value = 0 | Maintains node graph integrity |
| Volume slider | Custom sliders | GainNode interpolation methods | Prevents audio clicks |
| Tempo change | Custom note scheduling | playbackRate or note duration scaling | Web Audio handles resampling |

**Key insight:** Browser APIs handle edge cases (permission denied, fullscreen exit via Esc, audio autoplay). Use them correctly rather than reimplementing.

## Common Pitfalls

### Pitfall 1: Speed Multiplier Applied Inconsistently
**What goes wrong:** Some entities speed up, others don't, causing desync
**Why it happens:** Speed multiplier applied in some places but not others
**How to avoid:** Apply multiplier at point of use in every update/physics calculation
**Warning signs:** Platforms move faster than player, music out of sync with gameplay

### Pitfall 2: Audio Clicks on Mute/Unmute
**What goes wrong:** Harsh clicking sounds when toggling mute
**Why it happens:** Setting gain.value directly causes discontinuity
**How to avoid:** Use exponentialRampToValueAtTime with short duration (0.05s)
**Warning signs:** Clicking sound when pressing M key

### Pitfall 3: Pause Not Pausing Everything
**What goes wrong:** Music keeps playing when game paused, or entities continue
**Why it happens:** Only checking pause in main update, not in sub-systems
**How to avoid:** Check gameState.mode at start of update(), return early if PAUSED
**Warning signs:** Music plays during pause, entity timers advance

### Pitfall 4: Fullscreen Escape Not Handled
**What goes wrong:** Game state confused when user presses Escape to exit fullscreen
**Why it happens:** Not listening to fullscreenchange event
**How to avoid:** Listen to fullscreenchange, update any fullscreen-related UI state
**Warning signs:** Fullscreen indicator wrong after Esc pressed

### Pitfall 5: Speed Multiplier Not Applied to Music
**What goes wrong:** Game speeds up but music stays same tempo
**Why it happens:** MusicPlayer note scheduling not aware of speed multiplier
**How to avoid:** Scale note durations by 1/speedMultiplier (faster = shorter notes)
**Warning signs:** Music sounds "off" after level 20 completion

### Pitfall 6: Level Flags Not Reset on New Game
**What goes wrong:** Invisible player persists after game restart
**Why it happens:** Level flags read once, not re-evaluated on reset
**How to avoid:** Check level flags every frame in render, not cached
**Warning signs:** Visual bugs after GAME_OVER -> restart

## Code Examples

Verified patterns from the existing codebase and official sources:

### Fullscreen Toggle
```typescript
// Source: MDN Fullscreen API
function toggleFullscreen(): void {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(console.error);
  } else {
    document.documentElement.requestFullscreen().catch(console.error);
  }
}
```

### Audio Mute/Unmute (Smooth)
```typescript
// Source: MDN GainNode documentation
class AudioManager {
  private _muted: boolean = false;

  setMuted(muted: boolean): void {
    if (!this.masterGain) return;
    this._muted = muted;
    const targetValue = muted ? 0.0001 : AUDIO.MASTER_VOLUME;  // Can't ramp to 0
    this.masterGain.gain.exponentialRampToValueAtTime(
      targetValue,
      this.audioContext.currentTime + 0.05
    );
  }

  toggleMute(): void {
    this.setMuted(!this._muted);
  }

  get isMuted(): boolean { return this._muted; }
}
```

### Volume Control
```typescript
// Source: MDN GainNode documentation
setVolume(value: number): void {
  if (!this.masterGain || this._muted) return;
  // Clamp to valid range
  const volume = Math.max(0.0001, Math.min(1.0, value));
  this.masterGain.gain.exponentialRampToValueAtTime(
    volume,
    this.audioContext.currentTime + 0.05
  );
}
```

### Speed-Adjusted Music Tempo
```typescript
// Source: Existing MusicPlayer pattern + Web Audio playbackRate concept
// Note: Since we schedule oscillators, we adjust note duration instead
class MusicPlayer {
  private speedMultiplier: number = 1.0;

  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
    // Note durations will be divided by this in playNote()
  }

  private scheduleNotes(): void {
    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAheadTime) {
      const note = this.sequence[this.currentNoteIndex];
      // Adjusted duration for speed
      const adjustedDuration = note.duration / this.speedMultiplier;
      this.playNote(note.frequency, this.nextNoteTime, adjustedDuration);
      this.nextNoteTime += adjustedDuration;
      this.currentNoteIndex = (this.currentNoteIndex + 1) % this.sequence.length;
    }
    // ... rest unchanged
  }
}
```

### Invisible Hazard Entity
```typescript
// Source: Existing DynamicEntity pattern
class InvisibleHazard extends DynamicEntity {
  constructor(def: EntityDef) {
    super(def.x, SCREEN.GROUND_Y - 16, 16, 16);
  }

  update(_dt: number): void {
    // Static - no movement
  }

  render(_ctx: CanvasRenderingContext2D): void {
    // Intentionally empty - invisible hazard has collision but no visual
  }

  isLethal(): boolean {
    return true;
  }

  reset(): void {
    // Nothing to reset for static invisible hazard
  }
}
```

### Pause Overlay Rendering
```typescript
// Source: Existing HUD pattern
function renderPauseOverlay(ctx: CanvasRenderingContext2D): void {
  // Semi-transparent overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // PAUSED text
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = HUD.FONT;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', SCREEN.GAME_WIDTH / 2, SCREEN.GAME_HEIGHT / 2);
  ctx.fillText('P - Resume | M - Mute | F - Fullscreen', SCREEN.GAME_WIDTH / 2, SCREEN.GAME_HEIGHT / 2 + 15);
  ctx.textAlign = 'left';
}
```

### Level Data with Special Flags
```typescript
// Source: Existing Level type + new flags
export interface Level {
  id: number;
  name: string;
  hint: string;
  layout: number[];
  entities: EntityDef[];
  // NEW: Special level flags
  hidePlayer?: boolean;    // Level 19
  hideHazards?: boolean;   // Level 13 (or entity-specific visibility)
  darkMode?: boolean;      // Level 20
}

// Example level 19
{
  id: 19,
  name: "WHERE IS SNOOPY?",
  hint: "Navigate blind",
  layout: [1, 1, 0, 0, 1, 1, 1, 1, 1, 1],
  entities: [
    { type: 'SPIKE', x: 180 }
  ],
  hidePlayer: true
}
```

### Well Done Screen and Loop-back
```typescript
// Source: Existing transition pattern
function handleLevelComplete(): void {
  if (levelManager.levelNumber === 20) {
    // Show "WELL DONE" then loop back
    startWellDoneTransition();
    gameState.incrementLoop();  // Increases speedMultiplier
    musicPlayer?.setSpeedMultiplier(gameState.speedMultiplier);
    // After transition, level 1 loads automatically via nextLevel()
  } else {
    // Normal level transition
    startTransition(levelManager.getNextLevelName());
  }
  levelManager.nextLevel();
  player.reset(STARTING_X, STARTING_Y);
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Vendor-prefixed fullscreen | Standard Fullscreen API | ~2018 | No prefixes needed |
| Direct audio gain changes | Gain interpolation methods | Always | Prevents audio clicks |
| Per-entity speed fields | Central speed multiplier | N/A (new) | Cleaner architecture |

**Deprecated/outdated:**
- `webkitRequestFullscreen`: Standard `requestFullscreen` now has broad support
- `mozRequestFullScreen`: Standard API preferred

## Open Questions

Things that couldn't be fully resolved:

1. **Level 17 "FIGURE IT" Puzzle Mechanics**
   - What we know: "Puzzle level. Platform moves only when Snoopy jumps/moves"
   - What's unclear: Exact trigger mechanism (jump-only? movement? timing?)
   - Recommendation: Implement as platform-triggered-by-jump, can tune during testing

2. **Levels 15, 16, 18 Specifics**
   - What we know: Game Report mentions 20 levels but details only specific ones
   - What's unclear: Exact mechanics for unnamed levels
   - Recommendation: Design as variations of existing mechanics (combinations of pits, spikes, platforms)

3. **"WELL DONE" Display Duration**
   - What we know: Should display after level 20, before restart
   - What's unclear: Exact timing/animation
   - Recommendation: Use same timing as level transition (BLACK -> TYPING -> WAIT)

## Sources

### Primary (HIGH confidence)
- Existing codebase (DynamicEntity, LevelManager, GameStateManager, MusicPlayer patterns)
- MDN Web Docs - Fullscreen API (requestFullscreen, exitFullscreen, fullscreenElement)
- MDN Web Docs - GainNode (volume control, mute implementation)
- MDN Web Docs - AudioBufferSourceNode.playbackRate (tempo concepts)

### Secondary (MEDIUM confidence)
- Game Report.md in repository (level descriptions, mechanics hints)

### Tertiary (LOW confidence)
- Level 15, 16, 17, 18 specifics require design decisions during implementation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing codebase patterns and standard browser APIs
- Architecture: HIGH - Extending well-tested existing patterns
- Pitfalls: HIGH - Based on known Web Audio and Fullscreen API behaviors
- Level mechanics: MEDIUM - Level 17 puzzle and levels 15/16/18 need design decisions

**Research date:** 2026-01-26
**Valid until:** 60 days (stable domain, existing patterns)
