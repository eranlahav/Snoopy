# Phase 4: Game State + Core Loop - Research

**Researched:** 2026-01-25
**Domain:** Game State Management, Lives System, Score Tracking, UI Text Rendering, Typing Effect Animation
**Confidence:** HIGH

## Summary

Phase 4 implements the complete game loop with lives, death handling, score tracking, and game state management. This phase converts the prototype from a "sandbox" where death has no consequences into a proper game with lives, game over, and level transitions with UI feedback.

The core challenges are:

1. **Lives System** - Track 3 lives, decrement on death, display in top bar
2. **Death → Reset Flow** - Instant hard cut to level start (no fade), decrement lives
3. **Game Over → Title** - Return to title screen when lives reach zero
4. **Score System** - Track points (level completion, time bonuses), display in top bar
5. **UI Text Rendering** - Level name centered in top bar, lives count, score display
6. **Level Transition** - Typing effect for level name between stages

Key findings:
1. **State machine pattern already exists** - Player uses `PlayerState` enum; extend to `GameState` for screen modes
2. **Top bar rendering exists** - Already draws level name and FPS; extend with lives and score
3. **Canvas text API is sufficient** - `ctx.fillText()` with monospace font matches C64 aesthetic
4. **Typing effect is timer-based** - Use existing delta-time pattern from death animation

**Primary recommendation:** Create a `GameStateManager` class that tracks lives, score, and game mode (PLAYING, GAME_OVER, LEVEL_TRANSITION). Extend existing render loop to display HUD elements. Use simple timer-based typing effect for level transitions.

## Standard Stack

This phase uses the existing project stack. No new libraries needed.

### Core (Already in Project)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe game state | Already in project |
| Canvas 2D | Browser | Text rendering | Already in project via Renderer.ts |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | - | All game state and UI can be done with vanilla TypeScript + Canvas |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Canvas text | Bitmap font sprites | More authentic but more work; monospace text works |
| Manual state machine | XState/Robot | Overkill for 3-4 states; simple enum + switch is cleaner |
| Custom typing effect | Library | Trivial to implement; no dependency needed |

**Installation:**
```bash
# No new packages needed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── systems/
│   ├── GameStateManager.ts   # NEW: Lives, score, game mode
│   └── LevelManager.ts       # MODIFY: Add level transition callbacks
├── ui/
│   └── HUD.ts                # NEW: Top bar rendering (lives, score, level name)
├── types.ts                  # EXTEND: Add GameMode enum
├── constants.ts              # EXTEND: Add UI and timing constants
└── main.ts                   # MODIFY: Integrate game state manager
```

### Pattern 1: Game State Machine with Modes

**What:** Top-level game mode that controls what updates and renders
**When to use:** Any game with multiple screens (playing, paused, game over, transitions)
**Example:**
```typescript
// Source: Standard game architecture pattern
export enum GameMode {
  PLAYING = 'PLAYING',
  LEVEL_TRANSITION = 'LEVEL_TRANSITION',
  GAME_OVER = 'GAME_OVER',
  TITLE = 'TITLE'
}

interface GameState {
  mode: GameMode;
  lives: number;
  score: number;
  levelNumber: number;
}

class GameStateManager {
  private state: GameState = {
    mode: GameMode.PLAYING,
    lives: 3,
    score: 0,
    levelNumber: 1
  };

  get lives(): number { return this.state.lives; }
  get score(): number { return this.state.score; }
  get mode(): GameMode { return this.state.mode; }

  die(): void {
    this.state.lives--;
    if (this.state.lives <= 0) {
      this.state.mode = GameMode.GAME_OVER;
    }
  }

  completeLevel(): void {
    this.state.mode = GameMode.LEVEL_TRANSITION;
    // Score bonus could be added here
  }

  reset(): void {
    this.state = {
      mode: GameMode.PLAYING,
      lives: 3,
      score: 0,
      levelNumber: 1
    };
  }
}
```

### Pattern 2: Timer-Based Typing Effect

**What:** Character-by-character text reveal using delta time accumulation
**When to use:** Level transitions, dialogue, retro text effects
**Example:**
```typescript
// Source: Derived from existing death animation timer pattern
interface TypingState {
  text: string;
  displayedChars: number;
  charTimer: number;
  complete: boolean;
}

const CHAR_DELAY_MS = 80;  // ms between each character

function updateTypingEffect(state: TypingState, dt: number): void {
  if (state.complete) return;

  state.charTimer += dt;
  while (state.charTimer >= CHAR_DELAY_MS && state.displayedChars < state.text.length) {
    state.charTimer -= CHAR_DELAY_MS;
    state.displayedChars++;
  }

  if (state.displayedChars >= state.text.length) {
    state.complete = true;
  }
}

function getDisplayedText(state: TypingState): string {
  return state.text.substring(0, state.displayedChars);
}
```

### Pattern 3: HUD Rendering with Fixed Positions

**What:** Draw UI elements at fixed screen positions in top bar
**When to use:** Score, lives, level name display
**Example:**
```typescript
// Source: Game Report.md UI specifications
// Top bar is 15px height in native resolution (320x200)
const TOP_BAR_Y = 10;  // Center text vertically in 15px bar

function renderHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = '#FFFFFF';  // C64 white
  ctx.font = '8px monospace';

  // Lives on left: "LIVES: 3" or hearts/icons
  ctx.textAlign = 'left';
  ctx.fillText(`LIVES: ${state.lives}`, 5, TOP_BAR_Y);

  // Level name centered
  ctx.textAlign = 'center';
  ctx.fillText(state.levelName, 160, TOP_BAR_Y);  // 160 = center of 320

  // Score on right
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE: ${state.score}`, 315, TOP_BAR_Y);

  // Reset alignment for other rendering
  ctx.textAlign = 'left';
}
```

### Pattern 4: Death → Reset → Game Over Flow

**What:** Sequence of state transitions when player dies
**When to use:** Core game loop death handling
**Example:**
```typescript
// Source: Game Report.md death sequence specification
// "The screen does not fade out. It 'hard cuts' (resets instantly)"

function handleDeathComplete(
  gameState: GameStateManager,
  levelManager: LevelManager,
  player: Player
): void {
  gameState.die();  // Decrement lives

  if (gameState.mode === GameMode.GAME_OVER) {
    // Zero lives: show game over, then return to title
    return;
  }

  // Lives remaining: instant reset
  // No fade, no transition - hard cut
  levelManager.reloadCurrentLevel();
  player.reset(STARTING_X, STARTING_Y);
}
```

### Pattern 5: Level Transition Sequence

**What:** Black screen with typing level name between stages
**When to use:** After reaching right edge, before gameplay resumes
**Example:**
```typescript
// Source: Game Report.md "Next Level Transition" specification
// "Screen immediately turns Black for 0.5 seconds"
// "Text at top types out one character at a time"

interface LevelTransition {
  state: 'BLACK_SCREEN' | 'TYPING' | 'WAIT' | 'DONE';
  timer: number;
  typingState: TypingState;
}

const BLACK_SCREEN_DURATION = 500;  // 0.5 seconds
const POST_TYPING_WAIT = 500;       // Wait after typing complete

function updateLevelTransition(transition: LevelTransition, dt: number): void {
  transition.timer += dt;

  switch (transition.state) {
    case 'BLACK_SCREEN':
      if (transition.timer >= BLACK_SCREEN_DURATION) {
        transition.state = 'TYPING';
        transition.timer = 0;
      }
      break;

    case 'TYPING':
      updateTypingEffect(transition.typingState, dt);
      if (transition.typingState.complete) {
        transition.state = 'WAIT';
        transition.timer = 0;
      }
      break;

    case 'WAIT':
      if (transition.timer >= POST_TYPING_WAIT) {
        transition.state = 'DONE';
      }
      break;
  }
}
```

### Anti-Patterns to Avoid

- **Global mutable state:** Keep game state in `GameStateManager` class, not loose globals
- **Mixing render logic with game logic:** HUD rendering separate from state updates
- **Complex state machine library:** Simple switch/enum is sufficient for 4 states
- **Async/callback hell for transitions:** Use timer accumulation pattern from existing code
- **Hardcoded UI positions:** Use constants for top bar layout dimensions

## Don't Hand-Roll

Problems that have established solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Text rendering | Bitmap font system | Canvas fillText | Good enough for C64 aesthetic |
| State machine | Custom event system | Enum + switch | Simple, debuggable, type-safe |
| Timer accumulation | Complex timing library | delta-time pattern | Already proven in Player.ts |
| Score formatting | Custom number renderer | String interpolation | Trivial operation |

**Key insight:** This phase is fundamentally about state tracking and UI display. The patterns are simple and well-established. Don't over-engineer.

## Common Pitfalls

### Pitfall 1: Death Resets Lives Instead of Decrementing
**What goes wrong:** Lives reset to 3 on death instead of decrementing
**Why it happens:** Calling `reset()` instead of `die()` or wrong order of operations
**How to avoid:** `die()` decrements lives, `reset()` is only for new game
**Warning signs:** Lives always show 3, game never ends

### Pitfall 2: Score Displays Wrong Due to Text Alignment
**What goes wrong:** Score appears cut off or misaligned
**Why it happens:** Forgetting to set `ctx.textAlign` before `fillText()`
**How to avoid:** Set alignment before each text draw, reset to 'left' after
**Warning signs:** Text overlaps or appears in wrong position

### Pitfall 3: Typing Effect Completes Instantly
**What goes wrong:** Full level name appears immediately, no typing animation
**Why it happens:** Using total elapsed time instead of delta time, or wrong timer math
**How to avoid:** Accumulate dt, process one character per interval
**Warning signs:** No visible character-by-character reveal

### Pitfall 4: Hard Cut Doesn't Feel Instant
**What goes wrong:** Reset has visible delay or flicker
**Why it happens:** Doing async operations or waiting for animation frames
**How to avoid:** Synchronous state reset: change state, redraw immediately
**Warning signs:** Black flash or partial frame between death and reset

### Pitfall 5: Game Over Triggers Mid-Death-Animation
**What goes wrong:** Game over screen appears before death animation completes
**Why it happens:** Checking lives immediately when die() is called
**How to avoid:** Death animation completes, THEN check for game over
**Warning signs:** Player death sequence cut short on final life

### Pitfall 6: Level Transition Skipped When Entering Game Over
**What goes wrong:** Reaching level end while dying causes confused state
**Why it happens:** Not checking game mode before level completion
**How to avoid:** Only check level completion when mode is PLAYING and player alive
**Warning signs:** State machine gets stuck or crashes

### Pitfall 7: Top Bar Text Illegible at Native Resolution
**What goes wrong:** Text too small or blurry after scaling
**Why it happens:** Font size designed for display resolution, not native
**How to avoid:** Use 8px font in native 320x200, it will scale up correctly
**Warning signs:** Text crisp at 3x scale but designed for wrong base size

## Code Examples

Verified patterns from project documentation:

### GameStateManager Class
```typescript
// Source: Derived from existing patterns and Game Report.md requirements
export enum GameMode {
  PLAYING = 'PLAYING',
  LEVEL_TRANSITION = 'LEVEL_TRANSITION',
  GAME_OVER = 'GAME_OVER'
  // TITLE added in later phase
}

export class GameStateManager {
  private lives: number = 3;
  private score: number = 0;
  private mode: GameMode = GameMode.PLAYING;

  // Transition state
  private transitionTimer: number = 0;
  private typingIndex: number = 0;
  private nextLevelName: string = '';

  constructor() {
    this.reset();
  }

  get currentLives(): number { return this.lives; }
  get currentScore(): number { return this.score; }
  get currentMode(): GameMode { return this.mode; }

  /**
   * Called when player completes death animation
   */
  handleDeath(): void {
    this.lives--;
    if (this.lives <= 0) {
      this.mode = GameMode.GAME_OVER;
    }
    // If lives > 0, stay in PLAYING mode for immediate reset
  }

  /**
   * Called when player reaches right edge
   */
  startLevelTransition(nextLevelName: string): void {
    this.mode = GameMode.LEVEL_TRANSITION;
    this.nextLevelName = nextLevelName;
    this.transitionTimer = 0;
    this.typingIndex = 0;
  }

  /**
   * Called when transition completes
   */
  finishTransition(): void {
    this.mode = GameMode.PLAYING;
  }

  /**
   * Add to score
   */
  addScore(points: number): void {
    this.score += points;
  }

  /**
   * Full game reset (new game)
   */
  reset(): void {
    this.lives = 3;
    this.score = 0;
    this.mode = GameMode.PLAYING;
    this.transitionTimer = 0;
    this.typingIndex = 0;
  }
}
```

### HUD Rendering
```typescript
// Source: Game Report.md, existing Renderer pattern
// Top bar is 15px in native resolution

const HUD = {
  LIVES_X: 5,
  SCORE_X: 315,
  LEVEL_NAME_X: 160,
  TEXT_Y: 10,
  FONT: '8px monospace'
};

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  lives: number,
  score: number,
  levelName: string,
  typingProgress?: number  // Optional: for typing effect (0-1)
): void {
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = HUD.FONT;

  // Lives on left
  ctx.textAlign = 'left';
  ctx.fillText(`LIVES: ${lives}`, HUD.LIVES_X, HUD.TEXT_Y);

  // Level name centered
  ctx.textAlign = 'center';
  const displayName = typingProgress !== undefined
    ? levelName.substring(0, Math.floor(levelName.length * typingProgress))
    : levelName;
  ctx.fillText(displayName, HUD.LEVEL_NAME_X, HUD.TEXT_Y);

  // Score on right
  ctx.textAlign = 'right';
  ctx.fillText(`${score}`, HUD.SCORE_X, HUD.TEXT_Y);

  // Reset alignment
  ctx.textAlign = 'left';
}
```

### Level Transition Controller
```typescript
// Source: Game Report.md "Next Level Transition" specification
export interface TransitionState {
  phase: 'BLACK' | 'TYPING' | 'WAIT' | 'COMPLETE';
  timer: number;
  levelName: string;
  displayedChars: number;
}

const TRANSITION_TIMING = {
  BLACK_DURATION: 500,      // 0.5s black screen
  CHAR_INTERVAL: 80,        // ms per character
  POST_TYPING_WAIT: 500     // Wait after typing complete
};

export function updateTransition(state: TransitionState, dt: number): void {
  state.timer += dt;

  switch (state.phase) {
    case 'BLACK':
      if (state.timer >= TRANSITION_TIMING.BLACK_DURATION) {
        state.phase = 'TYPING';
        state.timer = 0;
        state.displayedChars = 0;
      }
      break;

    case 'TYPING':
      const charsToShow = Math.floor(state.timer / TRANSITION_TIMING.CHAR_INTERVAL);
      state.displayedChars = Math.min(charsToShow, state.levelName.length);

      if (state.displayedChars >= state.levelName.length) {
        state.phase = 'WAIT';
        state.timer = 0;
      }
      break;

    case 'WAIT':
      if (state.timer >= TRANSITION_TIMING.POST_TYPING_WAIT) {
        state.phase = 'COMPLETE';
      }
      break;
  }
}

export function renderTransition(
  ctx: CanvasRenderingContext2D,
  state: TransitionState
): void {
  // Full black screen during transition
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Show typing text in center
  if (state.phase === 'TYPING' || state.phase === 'WAIT') {
    ctx.fillStyle = C64_COLORS.WHITE;
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      state.levelName.substring(0, state.displayedChars),
      SCREEN.GAME_WIDTH / 2,
      SCREEN.GAME_HEIGHT / 2
    );
    ctx.textAlign = 'left';
  }
}
```

### Updated Main Loop Integration
```typescript
// Source: Derived from existing main.ts structure

// In update():
function update(dt: number): void {
  // Handle game mode
  if (gameState.currentMode === GameMode.GAME_OVER) {
    // Wait for input to return to title
    return;
  }

  if (gameState.currentMode === GameMode.LEVEL_TRANSITION) {
    updateTransition(transitionState, dt);
    if (transitionState.phase === 'COMPLETE') {
      gameState.finishTransition();
      levelManager.loadNextLevel();
      player.reset(STARTING_X, STARTING_Y);
    }
    return;
  }

  // Normal PLAYING mode
  if (player.state === PlayerState.DEAD) {
    player.updateDeathSequence(dt);
    if (player.shouldReset()) {
      gameState.handleDeath();
      if (gameState.currentMode === GameMode.GAME_OVER) {
        return;  // Stay on game over screen
      }
      // Hard cut reset
      player.reset(STARTING_X, STARTING_Y);
    }
    return;
  }

  // ... existing physics/collision code ...

  // Level completion
  if (levelManager.isLevelComplete(player.x, player.width)) {
    const nextLevelName = levelManager.getNextLevelName();
    gameState.startLevelTransition(nextLevelName);
    return;
  }
}

// In render():
function render(): void {
  // Transition renders its own screen
  if (gameState.currentMode === GameMode.LEVEL_TRANSITION) {
    renderTransition(renderer.ctx, transitionState);
    renderer.present();
    return;
  }

  // Game over screen
  if (gameState.currentMode === GameMode.GAME_OVER) {
    renderer.clear();
    const ctx = renderer.ctx;
    ctx.fillStyle = C64_COLORS.WHITE;
    ctx.font = '8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', 160, 100);
    ctx.textAlign = 'left';
    renderer.present();
    return;
  }

  // Normal game rendering
  renderer.clear();
  // ... existing floor/hazard/player rendering ...

  // HUD last (on top)
  renderHUD(
    renderer.ctx,
    gameState.currentLives,
    gameState.currentScore,
    levelManager.currentLevel.name
  );

  renderer.present();
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Global score variable | Encapsulated GameState class | Industry standard | Easier to manage and debug |
| Immediate state changes | State machine with modes | Standard practice | Clean transitions, no race conditions |
| Separate update/render timers | Unified game loop with mode checks | Established | Consistent frame timing |

**Deprecated/outdated:**
- N/A - These are fundamental game patterns that haven't changed

## Open Questions

Things that couldn't be fully resolved:

1. **Score values for level completion**
   - What we know: Score should update and display
   - What's unclear: Original game's exact scoring (points per level, bonuses)
   - Recommendation: Start with 100 points per level; tune later if reference found

2. **Title screen implementation**
   - What we know: Game over should "return to title screen"
   - What's unclear: Full title screen UI is out of Phase 4 scope
   - Recommendation: Simple "PRESS SPACE" text, transitions to level 1

3. **Level name position during transition vs. gameplay**
   - What we know: Typing effect happens between levels, normal display during play
   - What's unclear: Whether level name shows during transition only or both
   - Recommendation: Center screen during transition, top bar during play

4. **Lives display format**
   - What we know: Should show remaining lives in top bar
   - What's unclear: Text ("LIVES: 3") vs. icons (heart sprites)
   - Recommendation: Text format matches C64 aesthetic; icons are Phase 7+ polish

## Sources

### Primary (HIGH confidence)
- `/Users/i306072/Documents/GitHub/Snnopy/Game Report.md` - Death sequence, level transition timing, HUD requirements
- `/Users/i306072/Documents/GitHub/Snnopy/.planning/REQUIREMENTS.md` - GS-01 through GS-07, LVL-20 requirements
- `/Users/i306072/Documents/GitHub/Snnopy/src/entities/Player.ts` - Existing death animation timer pattern
- `/Users/i306072/Documents/GitHub/Snnopy/src/main.ts` - Existing render loop and update structure

### Secondary (MEDIUM confidence)
- `/Users/i306072/Documents/GitHub/Snnopy/.planning/phases/03-level-system-static-hazards/03-RESEARCH.md` - LevelManager patterns
- Canvas 2D API documentation - fillText(), textAlign properties (browser standard)

### Tertiary (LOW confidence)
- N/A - All claims verified with project documentation

## Metadata

**Confidence breakdown:**
- Lives system: HIGH - Simple counter, well-defined in requirements
- Death/reset flow: HIGH - Explicitly defined in Game Report.md
- Score tracking: MEDIUM - Values not specified, pattern clear
- UI rendering: HIGH - Canvas text API is standard, existing pattern works
- Typing effect: HIGH - Timer pattern already proven in death animation
- Game over flow: MEDIUM - Return to title specified but title screen scope unclear

**Research date:** 2026-01-25
**Valid until:** Indefinite (project-specific patterns, not external libraries)

---

## Quick Implementation Reference

For the planner, key implementation points:

### Lives System (GS-01, GS-07)
```typescript
// Start: 3 lives
// Death: lives--
// Display: "LIVES: 3" at left of top bar
// Game over check: lives <= 0
```

### Death → Reset (GS-03)
```typescript
// Death animation completes (existing shouldReset())
// Decrement lives
// If lives > 0: instant reset (hard cut)
//   - player.reset() at starting position
//   - Keep current level
// If lives <= 0: trigger game over
```

### Game Over (GS-04)
```typescript
// Mode: GAME_OVER
// Render: Black screen with "GAME OVER" centered
// Wait for input: Return to title/restart
```

### Score (GS-05)
```typescript
// Track: points
// Display: Right side of top bar
// Update: On level completion (100 points default)
```

### Level Name (GS-06)
```typescript
// During gameplay: Top bar, centered, white text
// During transition: Typing effect on black background
```

### Typing Effect (LVL-20)
```typescript
// Between levels: Full black screen
// Timer: ~80ms per character
// Sequence: BLACK(500ms) -> TYPING -> WAIT(500ms) -> COMPLETE
```

### Integration with Existing Code
- Extend types.ts with GameMode enum
- Add constants for UI positions and timing
- Modify main.ts update() to check game mode first
- Modify main.ts render() to render appropriate screen per mode
- Create GameStateManager.ts for state encapsulation
- Optionally create ui/HUD.ts for HUD rendering
