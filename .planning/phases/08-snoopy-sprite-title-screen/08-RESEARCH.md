# Phase 8: Snoopy Sprite + Title Screen - Research

**Researched:** 2026-01-26
**Domain:** Pixel Art Sprite Design, Canvas 2D Bitmask Rendering, Game State Management
**Confidence:** HIGH

## Summary

Phase 8 addresses two core visual parity requirements: an accurate Snoopy sprite and an authentic title screen. The sprite work involves redesigning the current 16x16 bitmask sprites to approximately 24x21 pixels with proper black outline, visible eye dot, and ear bump matching the original C64 game. The title screen requires adding a new `TITLE_SCREEN` game mode with proper text rendering and sprite positioning.

The existing codebase already has a robust sprite rendering system using bitmask-to-ImageData conversion (`SpriteRenderer.ts`) and a game state machine (`GameStateManager.ts` with `GameMode` enum). The architecture supports these changes without significant refactoring - the sprite dimensions need updating, new bitmask data needs authoring, and a new game mode needs integrating.

Analysis of reference screenshots (`Screenshots/snoopy-sprite_1-5.png` and `Screenshots/146774.png`) provides pixel-accurate templates for both the sprite redesign and title screen layout. The title screen shows "RADARSOFT PROUDLY PRESENTS:" header, a styled "SNOOPY" logo with olive/yellow colors, a start prompt, and a large Snoopy sprite positioned below center.

**Primary recommendation:** Extend existing bitmask system to 24x21 dimensions with multi-color support (black outline + white fill), add `GameMode.TITLE_SCREEN` to state machine, render title screen before first gameplay.

## Standard Stack

The established libraries/tools for this phase:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe sprite dimensions | Catches size mismatches at compile time |
| HTML5 Canvas 2D | Native | Sprite and text rendering | Already established in codebase |
| Existing SpriteRenderer | Local | Bitmask to ImageData | Proven pattern, just needs dimension update |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | No new dependencies | Phase uses existing patterns |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Bitmask strings | PNG files | Would require image loading, current approach is simpler |
| Multi-color bitmask | Separate outline/fill sprites | Overlapping sprites more complex, single multi-value bitmask cleaner |
| Canvas text | Bitmap font | Canvas text works fine at C64 resolution, bitmap font is Phase 11 polish |

**Installation:**
```bash
# No new dependencies - phase uses existing stack
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── sprites/
│   ├── SnoopySprites.ts    # MODIFY: Expand to 24x21 with outline data
│   └── SpriteRenderer.ts   # MODIFY: Support multi-color bitmasks
├── types.ts                # MODIFY: Add GameMode.TITLE_SCREEN
├── systems/
│   └── GameStateManager.ts # MODIFY: Handle title screen state
├── ui/
│   ├── HUD.ts              # Existing
│   └── TitleScreen.ts      # NEW: Title screen rendering
├── constants.ts            # MODIFY: Add title screen colors/positions
└── main.ts                 # MODIFY: Initialize with title screen
```

### Pattern 1: Multi-Value Bitmask for Outline + Fill

**What:** Use '0', '1', '2' values in bitmask strings where 0=transparent, 1=black (outline), 2=white (fill).

**When to use:** Any sprite requiring distinct outline and fill colors.

**Example:**
```typescript
// Current: Binary bitmask (16x16)
export const SNOOPY_IDLE: string[] = [
  '0000011111000000',  // Only 0 and 1
  ...
];

// New: Ternary bitmask (24x21)
// 0 = transparent, 1 = black outline, 2 = white fill
export const SNOOPY_IDLE_V2: string[] = [
  '000000011111111000000000',  // Row 0: Head top
  '000001122222221100000000',  // Row 1: Outline + fill
  // ... 21 rows total
];

function createMultiColorSprite(
  bitmask: string[],
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): ImageData {
  const imageData = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    const row = bitmask[y] || '';
    for (let x = 0; x < width; x++) {
      const pixel = row[x] || '0';
      const index = (y * width + x) * 4;

      if (pixel === '2') {
        // White fill
        imageData.data[index] = 255;
        imageData.data[index + 1] = 255;
        imageData.data[index + 2] = 255;
        imageData.data[index + 3] = 255;
      } else if (pixel === '1') {
        // Black outline
        imageData.data[index] = 0;
        imageData.data[index + 1] = 0;
        imageData.data[index + 2] = 0;
        imageData.data[index + 3] = 255;
      }
      // pixel === '0' stays transparent (default)
    }
  }

  return imageData;
}
```

### Pattern 2: Title Screen Game Mode

**What:** Add `TITLE_SCREEN` as initial game mode, transition to `PLAYING` on any key press.

**When to use:** Any game requiring a title/start screen before gameplay.

**Example:**
```typescript
// types.ts
export enum GameMode {
  TITLE_SCREEN = 'TITLE_SCREEN',  // NEW: Initial state
  PLAYING = 'PLAYING',
  LEVEL_TRANSITION = 'LEVEL_TRANSITION',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'
}

// GameStateManager.ts
export class GameStateManager {
  constructor() {
    this._mode = GameMode.TITLE_SCREEN;  // Start at title screen
    // ...
  }

  startGame(): void {
    if (this._mode === GameMode.TITLE_SCREEN) {
      this._mode = GameMode.PLAYING;
    }
  }
}

// main.ts - key handler
document.addEventListener('keydown', async (e) => {
  await initAudio();  // Audio on first interaction

  if (gameState.mode === GameMode.TITLE_SCREEN) {
    gameState.startGame();
    startTransition(levelManager.currentLevel.name);
    return;
  }
  // ... rest of key handling
});
```

### Pattern 3: Styled Text Rendering for Logo

**What:** Render "SNOOPY" logo with per-character colors matching original (olive/yellow styling).

**When to use:** Title screens or UI elements requiring multi-color text.

**Example:**
```typescript
// TitleScreen.ts
const TITLE_COLORS = {
  HEADER: '#C0C0C0',      // Light gray for "RADARSOFT PROUDLY PRESENTS:"
  LOGO_OLIVE: '#6B8E23',  // Olive green for S, N, P, Y
  LOGO_YELLOW: '#DAA520', // Gold/yellow for O, O
  PROMPT: '#C0C0C0',      // Light gray for prompt text
};

function renderSnoopyLogo(ctx: CanvasRenderingContext2D, y: number): void {
  const letters = ['S', 'n', 'O', 'O', 'P', 'y'];
  const colors = [
    TITLE_COLORS.LOGO_OLIVE,  // S
    TITLE_COLORS.LOGO_OLIVE,  // n
    TITLE_COLORS.LOGO_YELLOW, // O
    TITLE_COLORS.LOGO_YELLOW, // O
    TITLE_COLORS.LOGO_OLIVE,  // P
    TITLE_COLORS.LOGO_OLIVE,  // y
  ];

  ctx.font = '16px monospace';  // Larger for logo
  ctx.textAlign = 'center';

  // Calculate total width for centering
  let totalWidth = 0;
  for (const letter of letters) {
    totalWidth += ctx.measureText(letter).width;
  }

  let x = (SCREEN.GAME_WIDTH - totalWidth) / 2;
  for (let i = 0; i < letters.length; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillText(letters[i], x, y);
    x += ctx.measureText(letters[i]).width;
  }
}
```

### Anti-Patterns to Avoid

- **Hardcoded pixel coordinates:** Use constants for all title screen positions (easy to adjust during visual verification)
- **Mixing sprite dimensions:** Don't mix 16x16 and 24x21 sprites in same rendering path without explicit dimension handling
- **Forgetting collision box update:** New sprite dimensions MUST update Player.width and Player.height
- **Blocking audio init on title screen:** Audio must initialize on first key press, not block rendering

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Sprite caching | Per-frame bitmask conversion | Existing spriteCache Map | Already implemented, performant |
| Game mode handling | Boolean flags | Existing GameMode enum | State machine pattern established |
| Text centering | Manual pixel math | ctx.textAlign = 'center' | Canvas API handles it |
| Key detection for "any key" | Individual key bindings | Single keydown listener | simpler, more reliable |

**Key insight:** The codebase already has most infrastructure needed. The work is extending existing patterns, not building new ones.

## Common Pitfalls

### Pitfall 1: Collision Box Mismatch After Sprite Resize
**What goes wrong:** Player passes through hazards or gets hit when visually clear because collision uses old 16x16 dimensions.
**Why it happens:** Sprite dimensions in SnoopySprites.ts updated but Player class still uses hardcoded 16x16.
**How to avoid:** Update Player class dimensions AND verify collision bounds:
```typescript
// Player.ts - MUST UPDATE
readonly width: number = 24;   // Was 16
readonly height: number = 21;  // Was 16
```
Also update starting Y position calculation:
```typescript
const STARTING_Y = SCREEN.GROUND_Y - 21;  // Was 16
```
**Warning signs:** Player feet float above ground, collides with hazards above head.

### Pitfall 2: Walk Animation Timing Feels Off
**What goes wrong:** Walk animation looks too fast or slow after sprite change.
**Why it happens:** Original 100ms frame duration was tuned for 16x16 sprites, larger sprites may need different timing.
**How to avoid:** Keep original timing (100ms) initially, adjust only if visual comparison shows mismatch with reference video.
**Warning signs:** Legs appear to slide or stutter compared to original game footage.

### Pitfall 3: Title Screen Blocks Game Loop
**What goes wrong:** FPS drops, audio doesn't initialize, game feels unresponsive.
**Why it happens:** Title screen logic added to update() without proper early return, or render() tries to draw gameplay elements.
**How to avoid:** Title screen is a distinct mode with early return:
```typescript
function update(dt: number): void {
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    // Title screen has no update logic
    return;
  }
  // ... normal game update
}

function render(): void {
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    renderTitleScreen(renderer.ctx);
    renderer.present();
    return;  // CRITICAL: Don't fall through to game rendering
  }
  // ... normal game rendering
}
```
**Warning signs:** Score/lives rendering visible during title screen, background color wrong.

### Pitfall 4: Sprite Outline Missing on Scaled Display
**What goes wrong:** Black outline visible in 320x200 but too thin to see when scaled to 960x600.
**Why it happens:** 1-pixel outline at native resolution is only 3 pixels at display scale.
**How to avoid:** Original C64 sprites have 1-pixel outlines that scale correctly at 3x. If outline looks wrong, verify sprite data is correct before adding artificial thickness.
**Warning signs:** Snoopy looks "flat" compared to screenshot reference.

### Pitfall 5: Title Screen Text Positioning Drift
**What goes wrong:** Text elements overlap or are positioned differently than original.
**Why it happens:** Font metrics vary between browsers, `textAlign` interacts with x position.
**How to avoid:** Define Y positions as constants, use `textAlign: 'center'` with `x = SCREEN.GAME_WIDTH / 2`:
```typescript
const TITLE_POSITIONS = {
  HEADER_Y: 25,
  LOGO_Y: 55,
  PROMPT_Y: 100,
  CREDIT_Y: 130,
  SPRITE_Y: 145,  // Snoopy sprite Y position
};
```
**Warning signs:** Text cuts off at edges, elements too close together.

## Code Examples

Verified patterns based on codebase analysis and reference screenshots:

### Complete 24x21 Sprite Data Structure

```typescript
// src/sprites/SnoopySprites.ts
// Based on visual analysis of Screenshots/snoopy-sprite_1-5.png

// Sprite configuration - UPDATED dimensions
export const SPRITE_CONFIG = {
  width: 24,
  height: 21,
  walkFrameDuration: 100,  // Keep original timing
} as const;

// Multi-value bitmask: 0=transparent, 1=black outline, 2=white fill
// Visual reference: Screenshots/snoopy-sprite_1.png (idle, facing right)
export const SNOOPY_IDLE_V2: string[] = [
  // Row 0-4: Head/ear area
  '000000001111110000000000',  // Top of head
  '000000112222211000000000',  // Head upper outline
  '000001222222222100000000',  // Head with ear bump
  '000012222122222210000000',  // Face with eye (1=eye dot)
  '000012222222222210000000',  // Lower face
  // Row 5-9: Snout/neck
  '000012222222222210000000',  // Snout
  '000001222222222100000000',  // Snout lower
  '000000122222221000000000',  // Neck
  '000000012222210000000000',  // Neck lower
  '000000122222221000000000',  // Upper body
  // Row 10-15: Body
  '000001222222222100000000',  // Body
  '000012222222222210000000',  // Body middle
  '000012222222222210000000',  // Body
  '000012222222222210000000',  // Body
  '000001222222222100000000',  // Body lower
  '000000122222221000000000',  // Hips
  // Row 16-20: Legs/feet
  '000000122112221000000000',  // Upper legs (split)
  '000000122112221000000000',  // Legs
  '000000122112221000000000',  // Lower legs
  '000000012001210000000000',  // Feet (thin)
  '000000012001210000000000',  // Feet base
];

// Note: Actual pixel data requires careful tracing from reference images
// The above is a structural template - final values need visual verification
```

### Title Screen Rendering Module

```typescript
// src/ui/TitleScreen.ts
import { C64_COLORS, SCREEN } from '../constants';
import { renderSprite, getPlayerSprite } from '../sprites/SpriteRenderer';
import { PlayerState } from '../types';

// Title screen color palette (from Screenshots/146774.png analysis)
const TITLE_COLORS = {
  BACKGROUND: C64_COLORS.BACKGROUND,  // Same cyan as game
  HEADER: '#C0C0C0',       // Light gray
  LOGO_OLIVE: '#6B8E23',   // Olive for S, N, P, Y
  LOGO_YELLOW: '#DAA520',  // Yellow/gold for O, O
  PROMPT: '#C0C0C0',       // Light gray
  CREDIT: '#C0C0C0',       // Light gray
} as const;

// Text positions (native 320x200 resolution)
const TITLE_LAYOUT = {
  HEADER_Y: 25,
  LOGO_Y: 55,
  PROMPT_Y: 100,
  CREDIT_Y: 130,
  SPRITE_X: 135,   // Centered-ish
  SPRITE_Y: 145,   // Below text
} as const;

export function renderTitleScreen(ctx: CanvasRenderingContext2D): void {
  // Background
  ctx.fillStyle = TITLE_COLORS.BACKGROUND;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Top bar (same as game)
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.TOP_BAR_HEIGHT);

  // Header text
  ctx.font = '8px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = TITLE_COLORS.HEADER;
  ctx.fillText('RADARSOFT PROUDLY PRESENTS:', SCREEN.GAME_WIDTH / 2, TITLE_LAYOUT.HEADER_Y);

  // Logo "SNOOPY" with colored letters
  renderSnoopyLogo(ctx, TITLE_LAYOUT.LOGO_Y);

  // Prompt
  ctx.fillStyle = TITLE_COLORS.PROMPT;
  ctx.fillText('ANY KEY TO START', SCREEN.GAME_WIDTH / 2, TITLE_LAYOUT.PROMPT_Y);

  // Credit line
  ctx.fillStyle = TITLE_COLORS.CREDIT;
  ctx.fillText("COPYRIGHT '84 PROGRAM BY C.KRAMER", SCREEN.GAME_WIDTH / 2, TITLE_LAYOUT.CREDIT_Y);

  // Snoopy sprite (idle, facing right)
  const sprite = getPlayerSprite(PlayerState.IDLE, true, 0);
  if (sprite) {
    renderSprite(ctx, sprite, TITLE_LAYOUT.SPRITE_X, TITLE_LAYOUT.SPRITE_Y, false);
  }

  ctx.textAlign = 'left';  // Reset
}

function renderSnoopyLogo(ctx: CanvasRenderingContext2D, y: number): void {
  // Larger font for logo
  ctx.font = '16px monospace';
  ctx.textAlign = 'left';

  const letters = ['S', 'n', 'O', 'O', 'P', 'y'];
  const colors = [
    TITLE_COLORS.LOGO_OLIVE,
    TITLE_COLORS.LOGO_OLIVE,
    TITLE_COLORS.LOGO_YELLOW,
    TITLE_COLORS.LOGO_YELLOW,
    TITLE_COLORS.LOGO_OLIVE,
    TITLE_COLORS.LOGO_OLIVE,
  ];

  // Calculate starting X for centering
  let totalWidth = 0;
  for (const letter of letters) {
    totalWidth += ctx.measureText(letter).width;
  }

  let x = (SCREEN.GAME_WIDTH - totalWidth) / 2;

  for (let i = 0; i < letters.length; i++) {
    ctx.fillStyle = colors[i];
    ctx.fillText(letters[i], x, y);
    x += ctx.measureText(letters[i]).width;
  }

  ctx.textAlign = 'left';  // Reset
}
```

### Updated Player Class Integration

```typescript
// src/entities/Player.ts - Changes needed

// OLD:
readonly width: number = 16;
readonly height: number = 16;

// NEW:
readonly width: number = 24;
readonly height: number = 21;

// Also update main.ts:
// OLD:
const STARTING_Y = SCREEN.GROUND_Y - 16;

// NEW:
const STARTING_Y = SCREEN.GROUND_Y - 21;
```

### Updated Sprite Renderer for Multi-Color

```typescript
// src/sprites/SpriteRenderer.ts - Extended createSpriteFromBitmask

export function createSpriteFromBitmask(
  bitmask: string[],
  color: string,           // Primary color (white for Snoopy)
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  outlineColor?: string    // NEW: Optional outline color
): ImageData {
  const imageData = ctx.createImageData(width, height);
  const fillRGB = parseColor(color);
  const outlineRGB = outlineColor ? parseColor(outlineColor) : null;

  for (let y = 0; y < height; y++) {
    const row = bitmask[y] || '';
    for (let x = 0; x < width; x++) {
      const pixel = row[x] || '0';
      const index = (y * width + x) * 4;

      if (pixel === '2') {
        // Fill color (white)
        imageData.data[index] = fillRGB.r;
        imageData.data[index + 1] = fillRGB.g;
        imageData.data[index + 2] = fillRGB.b;
        imageData.data[index + 3] = 255;
      } else if (pixel === '1' && outlineRGB) {
        // Outline color (black)
        imageData.data[index] = outlineRGB.r;
        imageData.data[index + 1] = outlineRGB.g;
        imageData.data[index + 2] = outlineRGB.b;
        imageData.data[index + 3] = 255;
      } else if (pixel === '1') {
        // Fallback: use primary color if no outline specified
        imageData.data[index] = fillRGB.r;
        imageData.data[index + 1] = fillRGB.g;
        imageData.data[index + 2] = fillRGB.b;
        imageData.data[index + 3] = 255;
      }
      // '0' = transparent (default zeros)
    }
  }

  return imageData;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Single-color bitmask | Multi-value bitmask | This phase | Enables outline + fill |
| 16x16 fixed sprites | Configurable dimensions | This phase | Accurate to original |
| No title screen | GameMode.TITLE_SCREEN | This phase | Complete game flow |
| Immediate gameplay start | Title screen first | This phase | Authentic experience |

**Deprecated/outdated:**
- 16x16 sprite data: Replace entirely with 24x21 versions
- SPRITE_CONFIG with old dimensions: Update to new sizes

## Sprite Reference Analysis

Based on visual analysis of `Screenshots/snoopy-sprite_1-5.png`:

### Key Sprite Features

| Feature | Current Implementation | Required |
|---------|----------------------|----------|
| Size | 16x16 | ~24x21 |
| Outline | None (solid white) | 1px black outline |
| Eye | None visible | Black dot on face |
| Ear | Simple curve | Distinct bump on head |
| Legs (idle) | Straight | Slightly apart |
| Legs (walk1) | Wide stride | Subtle shuffle |
| Legs (walk2) | Together | Mid-stride |

### Animation Analysis

From reference images, the walk animation is a subtle shuffle rather than an exaggerated stride:
- Walk frame 1: Legs slightly apart, one foot slightly forward
- Walk frame 2: Legs closer together, mid-transition
- The difference is ~2-3 pixels of leg movement, not the dramatic scissor motion in current implementation

### Title Screen Layout Analysis

From `Screenshots/146774.png`:
- Blue/purple bar at top (similar to game HUD bar)
- Gray text "RADARSOFT PROUDLY PRESENTS:"
- Large "SNOOPY" logo with olive/yellow coloring (lowercase "n" and "y" noted)
- "ANY KEY TO START+" prompt
- "A PUBLIC DOMAIN PROGRAM - SNOOPY" credit
- Snoopy sprite positioned lower-center, facing right

Note: Screenshot shows "A PUBLIC DOMAIN PROGRAM - SNOOPY" but requirements specify "COPYRIGHT '84 PROGRAM BY C.KRAMER" - may need user clarification on which version to implement.

## Open Questions

Things that require user decision or further investigation:

1. **Credit Line Text Discrepancy**
   - What we know: Screenshot shows "A PUBLIC DOMAIN PROGRAM - SNOOPY"
   - Requirements say: "COPYRIGHT '84 PROGRAM BY C.KRAMER"
   - Recommendation: Use requirement text (COPYRIGHT '84) as authoritative; may be different version of game

2. **Exact Sprite Pixel Data**
   - What we know: General shape and proportions visible in screenshots
   - What's unclear: Exact pixel-by-pixel placement for outline and fill
   - Recommendation: Create initial sprites based on visual analysis, iterate with side-by-side comparison

3. **Logo Font Style**
   - What we know: "SNOOPY" appears as stylized text with mixed case (Sn OO Py)
   - What's unclear: Whether this is a bitmap font or canvas text styling
   - Recommendation: Start with canvas text + colors, switch to bitmap if needed for accuracy

4. **Title Screen Sprite Position**
   - What we know: Sprite appears below text, roughly centered
   - What's unclear: Exact X,Y coordinates
   - Recommendation: Use constants (TITLE_LAYOUT), adjust during visual verification

## Sources

### Primary (HIGH confidence)
- Existing codebase analysis:
  - `src/sprites/SnoopySprites.ts` - Current sprite system
  - `src/sprites/SpriteRenderer.ts` - Bitmask rendering pattern
  - `src/systems/GameStateManager.ts` - Game mode state machine
  - `src/types.ts` - GameMode enum
- Reference screenshots:
  - `Screenshots/snoopy-sprite_1-5.png` - Sprite visual reference
  - `Screenshots/146774.png` - Title screen layout
  - `Screenshots/snoopy_1.png` - In-game sprite context

### Secondary (MEDIUM confidence)
- Phase 1 Research (`01-RESEARCH.md`) - Canvas rendering patterns
- MDN Canvas 2D documentation - Text rendering APIs

### Tertiary (LOW confidence)
- Visual estimation of pixel coordinates from screenshots
- Color analysis from PNG files (may not be exact C64 palette)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Uses existing codebase patterns
- Architecture: HIGH - Extends proven state machine and sprite system
- Sprite dimensions: MEDIUM - Based on screenshot measurement, needs verification
- Title screen layout: MEDIUM - Visual estimation from screenshot
- Pitfalls: HIGH - Based on codebase analysis and common Canvas patterns

**Research date:** 2026-01-26
**Valid until:** 30 days (stable patterns, sprite data may need iteration)
