# Phase 12: Title Screen Enhancements - Research

**Researched:** 2026-01-28
**Domain:** Canvas Animation, Color Cycling, Sprite Animation Systems
**Confidence:** HIGH

## Summary

Phase 12 adds two visual enhancements to the existing title screen: rainbow color-cycling for the "SNOOPY" logo letters and a demo mode where Snoopy auto-walks across the screen. These are cosmetic animation features that enhance the authentic C64 experience without affecting gameplay mechanics.

The existing codebase has a solid foundation: `TitleScreen.ts` already renders the logo with per-letter colors using `getLogoLetters()`, and the PNG sprite system supports walk animations. The core challenge is integrating frame-based animation into the static title screen render.

The implementation requires:
1. **Color cycling**: Maintain a frame counter and letter color offset array, rotating colors through the C64 palette every 10 frames
2. **Demo walk**: Create an autonomous walking entity with position wrapping, using existing `getPlayerSprite()` for walk animation frames

**Primary recommendation:** Add animation state to TitleScreen module (frame counter, demo Snoopy position), update state in main loop's update function when in TITLE_SCREEN mode, and render animated elements in `renderTitleScreen()`.

## Standard Stack

The established libraries/tools for this phase:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe animation state | Existing codebase standard |
| HTML5 Canvas 2D | Native | Sprite and colored text rendering | Already established |
| Existing PngSpriteLoader | Local | Walk animation sprites | PNG sprites already integrated |
| Existing TitleLogoSprites | Local | Per-letter logo rendering | Already supports per-letter colors |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | No new dependencies | Phase extends existing patterns |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Frame counter in module | requestAnimationFrame delta | Existing game loop handles timing |
| Color array rotation | Shader-based cycling | Overkill for 6 letters, JS array simpler |
| Custom demo entity | Re-use Player class | Player has physics overhead, simpler to just track position |

**Installation:**
```bash
# No new dependencies - phase uses existing stack
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── ui/
│   └── TitleScreen.ts       # MODIFY: Add animation state and update function
├── constants.ts             # MODIFY: Add C64_PALETTE array for color cycling
├── main.ts                  # MODIFY: Call titleScreenUpdate() in update loop
└── sprites/
    └── TitleLogoSprites.ts  # EXISTING: Already supports per-letter colors
```

### Pattern 1: Frame-Based Color Cycling

**What:** Maintain a frame counter that increments each update. Every N frames, shift the letter colors by one position through the C64 palette.

**When to use:** Any visual effect that should cycle through colors at a fixed rate independent of game state.

**Example:**
```typescript
// src/ui/TitleScreen.ts

// C64 palette colors for rainbow cycling (subset of vivid colors)
const RAINBOW_COLORS = [
  '#FF7777',  // Light Red
  '#EEEE77',  // Yellow
  '#AAFF66',  // Light Green
  '#00CC55',  // Green
  '#AAFFEE',  // Cyan
  '#0088FF',  // Light Blue
  '#CC44CC',  // Purple
  '#DD8855',  // Orange
];

// Animation state (module-level)
let frameCounter = 0;
let colorOffset = 0;

// Call from main.ts update() when in TITLE_SCREEN mode
export function updateTitleScreen(dt: number): void {
  frameCounter++;

  // Cycle colors every 10 frames (at 60fps = ~6 color changes per second)
  if (frameCounter >= 10) {
    frameCounter = 0;
    colorOffset = (colorOffset + 1) % RAINBOW_COLORS.length;
  }
}

// Get color for letter index (0-5 for S,n,O,O,P,y)
function getLetterColor(letterIndex: number): string {
  const paletteIndex = (letterIndex + colorOffset) % RAINBOW_COLORS.length;
  return RAINBOW_COLORS[paletteIndex];
}
```

### Pattern 2: Autonomous Demo Walk

**What:** Track Snoopy's X position and walk animation frame separately from the Player entity. Move at constant speed, wrap position when off-screen.

**When to use:** Demo/attract modes where character movement should be deterministic without physics simulation.

**Example:**
```typescript
// Demo walk state (module-level)
let demoSnoopyX = -40;  // Start off-screen left
let demoWalkFrame = 0;
let walkFrameTimer = 0;

const DEMO_WALK_SPEED = 1.5;  // Pixels per frame
const WALK_FRAME_DURATION = 100;  // ms per animation frame

export function updateTitleScreen(dt: number): void {
  // ... color cycling code ...

  // Update demo Snoopy walk
  demoSnoopyX += DEMO_WALK_SPEED;

  // Wrap when fully off-screen right
  if (demoSnoopyX > SCREEN.GAME_WIDTH + 40) {
    demoSnoopyX = -40;
  }

  // Update walk animation frame
  walkFrameTimer += dt;
  if (walkFrameTimer >= WALK_FRAME_DURATION) {
    walkFrameTimer -= WALK_FRAME_DURATION;
    demoWalkFrame = demoWalkFrame === 0 ? 1 : 0;
  }
}

// In renderTitleScreen():
const walkSpriteName = demoWalkFrame === 0 ? 'WALK1' : 'WALK2';
const sprite = getPngSprite(walkSpriteName, true);  // Always facing right
if (sprite) {
  renderSprite(ctx, sprite, demoSnoopyX, DEMO_SNOOPY_Y, false);
}
```

### Pattern 3: Title Screen State Integration with Game Loop

**What:** Add an update function for title screen animations that is called from the main game loop when in TITLE_SCREEN mode.

**When to use:** Any game mode that needs time-based updates but isn't "gameplay".

**Example:**
```typescript
// src/main.ts

import { updateTitleScreen, renderTitleScreen, resetTitleScreen } from './ui/TitleScreen';

function update(dt: number): void {
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    updateTitleScreen(dt);  // NEW: Update title screen animations
    return;
  }
  // ... rest of game update
}

// When starting game from title screen:
document.addEventListener('keydown', async (e) => {
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    resetTitleScreen();  // NEW: Reset animation state for next time
    gameState.startGame();
    // ...
  }
});
```

### Anti-Patterns to Avoid

- **Coupling animation to render():** Don't update frame counters inside render function - it ties animation speed to frame rate
- **Using Player entity for demo:** Player class has physics, input handling, collision - unnecessary complexity for visual demo
- **Hardcoding color values in render:** Use a palette array for easy cycling and maintenance
- **Forgetting to reset state:** When returning to title screen, animation state should reset to initial values

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Walk sprite switching | Manual image loading | Existing `getPngSprite()` | Already caches and handles flipping |
| Frame timing | Manual Date.now() calls | Game loop's `dt` parameter | Already provides delta time |
| Color palette | Individual hex strings | C64_COLORS constant object | Already defined in constants.ts |
| Sprite rendering | Manual canvas.drawImage | Existing `renderSprite()` | Handles scaling and positioning |

**Key insight:** The title screen enhancement is purely additive. Existing sprite system, game loop timing, and color constants provide all needed infrastructure.

## Common Pitfalls

### Pitfall 1: Color Cycling Too Fast/Slow
**What goes wrong:** Rainbow effect looks like seizure-inducing strobe or barely perceptible drift.
**Why it happens:** Frame interval not tuned to 60fps game loop, or using wall clock instead of frame count.
**How to avoid:** Use frame counter, not milliseconds. At 60fps, 10 frames = 167ms = ~6 cycles/second which creates visible but smooth effect.
**Warning signs:** Colors change every frame (too fast) or every several seconds (too slow).

### Pitfall 2: Demo Walk Snaps Instead of Wraps
**What goes wrong:** Snoopy disappears abruptly at right edge, reappears abruptly at left edge.
**Why it happens:** Position reset uses x=0 instead of accounting for sprite width.
**How to avoid:** Start position at `-spriteWidth`, wrap when `x > SCREEN.GAME_WIDTH + margin`:
```typescript
const SPRITE_WIDTH = 34;  // From SPRITE_CONFIG
if (demoSnoopyX > SCREEN.GAME_WIDTH + 20) {
  demoSnoopyX = -SPRITE_WIDTH - 20;
}
```
**Warning signs:** Visual "pop" when Snoopy changes sides.

### Pitfall 3: Animation State Persists Incorrectly
**What goes wrong:** Returning to title screen (e.g., after game over) shows Snoopy mid-screen instead of starting from left.
**Why it happens:** Module-level state not reset when leaving/entering title screen.
**How to avoid:** Provide `resetTitleScreen()` function, call when entering title mode:
```typescript
export function resetTitleScreen(): void {
  frameCounter = 0;
  colorOffset = 0;
  demoSnoopyX = -SPRITE_WIDTH;
  demoWalkFrame = 0;
  walkFrameTimer = 0;
}
```
**Warning signs:** Demo Snoopy appears in unexpected position on subsequent title screen views.

### Pitfall 4: Walk Animation Out of Sync with Movement
**What goes wrong:** Legs appear to "moonwalk" - animation frame changes but movement speed doesn't match.
**Why it happens:** Walk frame duration tuned for gameplay walk speed (2.5 px/frame), demo uses different speed.
**How to avoid:** Match walk animation timing to demo walk speed. Original gameplay uses 100ms/frame at 2.5px/frame. Demo at 1.5px/frame should use ~167ms/frame for same visual ratio.
**Warning signs:** Legs shuffle faster than body moves (sliding effect).

### Pitfall 5: Title Screen Blocks Key Input
**What goes wrong:** "Any key to start" doesn't work, or takes multiple presses.
**Why it happens:** Update function returns early before key events are processed, or key handler checks wrong mode.
**How to avoid:** Key handler runs independent of update(). Verify mode check is correct:
```typescript
// CORRECT - in keydown handler
if (gameState.mode === GameMode.TITLE_SCREEN) {
  // Start game immediately
}
```
**Warning signs:** Need to press key repeatedly, or key press during demo walk transition gets ignored.

## Code Examples

Verified patterns based on codebase analysis:

### Complete TitleScreen Module with Animation

```typescript
// src/ui/TitleScreen.ts - Enhanced with animation

import { SCREEN, C64_COLORS, TITLE_SCREEN } from '../constants';
import { getPngSprite, renderSprite } from '../sprites/SpriteRenderer';
import { PlayerState } from '../types';
import { getLogoLetters, LogoLetter } from '../sprites/TitleLogoSprites';
import { SPRITE_CONFIG } from '../sprites/SnoopySprites';

// Rainbow palette for color cycling (8 vivid C64 colors)
const RAINBOW_PALETTE = [
  C64_COLORS.RED,         // #880000
  C64_COLORS.ORANGE,      // #DD8855
  C64_COLORS.YELLOW,      // #EEEE77
  C64_COLORS.GREEN,       // #00CC55
  C64_COLORS.CYAN,        // #AAFFEE
  C64_COLORS.LIGHT_BLUE,  // #0088FF
  C64_COLORS.PURPLE,      // #CC44CC
  C64_COLORS.LIGHT_RED,   // #FF7777
];

// Animation constants
const COLOR_CYCLE_FRAMES = 10;  // Frames between color shifts
const DEMO_WALK_SPEED = 1.5;    // Pixels per update
const DEMO_WALK_FRAME_MS = 150; // Walk animation timing (slightly slower than gameplay)
const DEMO_SNOOPY_Y = 130;      // Y position for demo walk

// Module-level animation state
let frameCounter = 0;
let colorOffset = 0;
let demoSnoopyX = -SPRITE_CONFIG.width;
let demoWalkFrame = 0;
let walkFrameTimer = 0;

/**
 * Reset title screen animation state
 * Call when entering TITLE_SCREEN mode
 */
export function resetTitleScreen(): void {
  frameCounter = 0;
  colorOffset = 0;
  demoSnoopyX = -SPRITE_CONFIG.width;
  demoWalkFrame = 0;
  walkFrameTimer = 0;
}

/**
 * Update title screen animations
 * Call from main loop when in TITLE_SCREEN mode
 */
export function updateTitleScreen(dt: number): void {
  // Color cycling
  frameCounter++;
  if (frameCounter >= COLOR_CYCLE_FRAMES) {
    frameCounter = 0;
    colorOffset = (colorOffset + 1) % RAINBOW_PALETTE.length;
  }

  // Demo walk movement
  demoSnoopyX += DEMO_WALK_SPEED;
  if (demoSnoopyX > SCREEN.GAME_WIDTH + 20) {
    demoSnoopyX = -SPRITE_CONFIG.width - 20;
  }

  // Walk animation frame
  walkFrameTimer += dt;
  if (walkFrameTimer >= DEMO_WALK_FRAME_MS) {
    walkFrameTimer -= DEMO_WALK_FRAME_MS;
    demoWalkFrame = demoWalkFrame === 0 ? 1 : 0;
  }
}

/**
 * Get cycling color for a letter by index
 */
function getCyclingColor(letterIndex: number): string {
  const paletteIndex = (letterIndex + colorOffset) % RAINBOW_PALETTE.length;
  return RAINBOW_PALETTE[paletteIndex];
}

/**
 * Render the complete title screen with animations
 */
export function renderTitleScreen(ctx: CanvasRenderingContext2D): void {
  // Background
  ctx.fillStyle = C64_COLORS.BACKGROUND;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Header text
  ctx.font = TITLE_SCREEN.HEADER_FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillText(TITLE_SCREEN.HEADER_TEXT, SCREEN.GAME_WIDTH / 2, TITLE_SCREEN.HEADER_Y);

  // Logo with color cycling
  renderSnoopyLogoAnimated(ctx, TITLE_SCREEN.LOGO_Y);

  // Prompt
  ctx.font = TITLE_SCREEN.HEADER_FONT;
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillText(TITLE_SCREEN.PROMPT_TEXT, SCREEN.GAME_WIDTH / 2, TITLE_SCREEN.PROMPT_Y);

  // Credit
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillText(TITLE_SCREEN.CREDIT_TEXT, SCREEN.GAME_WIDTH / 2, TITLE_SCREEN.CREDIT_Y);

  // Demo walking Snoopy
  const walkSpriteName = demoWalkFrame === 0 ? 'WALK1' : 'WALK2';
  const sprite = getPngSprite(walkSpriteName, true);  // Always facing right
  if (sprite) {
    renderSprite(ctx, sprite, demoSnoopyX, DEMO_SNOOPY_Y, false);
  }

  ctx.textAlign = 'left';
}

/**
 * Render logo with animated color cycling
 */
function renderSnoopyLogoAnimated(ctx: CanvasRenderingContext2D, y: number): void {
  // Get base letters (we'll override colors)
  const baseLetters = getLogoLetters(TITLE_SCREEN.LOGO_GREEN, TITLE_SCREEN.LOGO_YELLOW);
  const scale = 1.5;

  // Calculate actual widths for positioning
  const actualWidths = baseLetters.map(letter => {
    let maxWidth = 0;
    for (const row of letter.bitmask) {
      for (let i = row.length - 1; i >= 0; i--) {
        if (row[i] !== '0') {
          maxWidth = Math.max(maxWidth, i + 1);
          break;
        }
      }
    }
    return Math.floor(maxWidth * scale);
  });

  const letterSpacing = -2;
  let totalWidth = actualWidths.reduce((sum, w) => sum + w, 0);
  totalWidth += letterSpacing * (baseLetters.length - 1);

  let x = Math.floor((SCREEN.GAME_WIDTH - totalWidth) / 2);

  // Render each letter with cycling color
  for (let i = 0; i < baseLetters.length; i++) {
    const letter = baseLetters[i];
    const cyclingColor = getCyclingColor(i);

    renderPixelLetterWithColor(ctx, letter, x, y, scale, cyclingColor);
    x += actualWidths[i] + letterSpacing;
  }
}

/**
 * Render a single letter with specified fill color
 */
function renderPixelLetterWithColor(
  ctx: CanvasRenderingContext2D,
  letter: LogoLetter,
  x: number,
  y: number,
  scale: number,
  fillColor: string
): void {
  const { bitmask } = letter;

  for (let row = 0; row < bitmask.length; row++) {
    const rowData = bitmask[row];
    for (let col = 0; col < rowData.length; col++) {
      const pixel = rowData[col];
      if (pixel === '0') continue;

      if (pixel === '1') {
        ctx.fillStyle = C64_COLORS.BLACK;  // Outline always black
      } else if (pixel === '2') {
        ctx.fillStyle = fillColor;  // Use cycling color
      }

      const px = Math.floor(x + col * scale);
      const py = Math.floor(y + row * scale);
      const pw = Math.ceil(scale);
      const ph = Math.ceil(scale);
      ctx.fillRect(px, py, pw, ph);
    }
  }
}
```

### Main Loop Integration

```typescript
// src/main.ts - Changes needed

import {
  renderTitleScreen,
  updateTitleScreen,
  resetTitleScreen
} from './ui/TitleScreen';

function update(dt: number): void {
  // Title screen has animation updates now
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    updateTitleScreen(dt);
    return;
  }
  // ... rest unchanged
}

// In keydown handler:
document.addEventListener('keydown', async (e) => {
  await initAudio();

  if (gameState.mode === GameMode.TITLE_SCREEN) {
    resetTitleScreen();  // Reset for next time
    gameState.startGame();
    startTransition(levelManager.currentLevel.name);
    return;
  }
  // ... rest unchanged
});

// In game over handler (if returning to title):
// resetTitleScreen();  // Reset animation state
```

### PngSpriteLoader Export (Verification)

```typescript
// Verify getPngSprite is exported from PngSpriteLoader
// Should already exist - used by getPlayerSprite()

export function getPngSprite(
  spriteName: string,
  facingRight: boolean
): HTMLImageElement | HTMLCanvasElement | null {
  // ... existing implementation
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Static logo colors | Animated color cycling | This phase | Rainbow effect matches original |
| Static Snoopy sprite | Demo walk animation | This phase | Attract mode authenticity |
| No title update() | updateTitleScreen(dt) | This phase | Animation timing support |
| Colors hardcoded per letter | Palette index + offset | This phase | Easy cycling implementation |

**Deprecated/outdated:**
- Static color assignments in renderSnoopyLogo() - replaced with getCyclingColor()
- Calling renderSprite with static position - now uses demoSnoopyX

## Open Questions

Things that could benefit from clarification:

1. **Exact Color Cycling Rate**
   - What we know: Requirements say "every 10 frames"
   - What's unclear: Is 10 frames referring to C64's 50Hz PAL or 60Hz NTSC?
   - Recommendation: Use 10 frames at 60fps (matches codebase), adjust if visual comparison shows mismatch

2. **Demo Walk Direction**
   - What we know: Requirements say "auto-walks across title screen"
   - What's unclear: Left-to-right only, or bidirectional with turning?
   - Recommendation: Start with left-to-right (simpler), add direction change if original shows it

3. **Demo Walk Y Position**
   - What we know: Original lobby.png shows Snoopy below text
   - What's unclear: Exact Y coordinate in original
   - Recommendation: Use current SPRITE_Y (130), matches screenshot position

4. **Color Palette Selection**
   - What we know: Should cycle through "C64 palette colors"
   - What's unclear: All 16 colors or subset? Order?
   - Recommendation: Use 8 vivid colors (skip black, white, grays, brown) for visible rainbow effect

## Sources

### Primary (HIGH confidence)
- Existing codebase analysis:
  - `src/ui/TitleScreen.ts` - Current title screen implementation
  - `src/sprites/TitleLogoSprites.ts` - Per-letter logo system
  - `src/sprites/SpriteRenderer.ts` - Sprite rendering utilities
  - `src/sprites/PngSpriteLoader.ts` - PNG sprite system
  - `src/constants.ts` - C64_COLORS palette definition
  - `src/main.ts` - Game loop integration point
- Reference screenshots:
  - `Screenshots/lobby.png` - Original C64 title screen
  - `.playwright-mcp/title-screen-current.png` - Current implementation

### Secondary (MEDIUM confidence)
- MDN Canvas 2D documentation - Animation patterns with requestAnimationFrame
- Phase 8 Research (08-RESEARCH.md) - Title screen patterns used previously

### Tertiary (LOW confidence)
- Visual estimation of timing from original game footage (10 frame interval based on requirements)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Uses existing codebase patterns exclusively
- Architecture: HIGH - Simple extension of existing title screen module
- Color cycling: HIGH - Well-defined requirement, straightforward implementation
- Demo walk: HIGH - Reuses existing sprite system
- Timing/tuning: MEDIUM - May need adjustment after visual testing
- Pitfalls: HIGH - Based on direct codebase analysis

**Research date:** 2026-01-28
**Valid until:** 30 days (stable patterns, timing may need iteration)
