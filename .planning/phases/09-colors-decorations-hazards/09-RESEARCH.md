# Phase 9: Colors + Decorations + Hazard Sprites - Research

**Researched:** 2026-01-26
**Domain:** C64 Color Palette, Pixel Art Sprites, Canvas 2D Rendering
**Confidence:** HIGH

## Summary

Phase 9 corrects the color palette and adds visual elements to match the original C64 Snoopy game. Visual analysis of reference screenshots (`snoopy_1.png` through `snoopy_8.png`) reveals several key discrepancies from the current implementation:

1. **Background color**: Original uses light gray (`#BBBBBB`), not cyan (`#70A4B2`)
2. **Floor color**: Original uses C64 green (`#00CC55`), current implementation is close
3. **Hazard colors**: Skulls and spikes should be black with white details, not solid white
4. **Fences**: Brown wooden fences appear at both screen edges as decorative elements
5. **Laser beams**: Blue vertical bars (`#0000AA`), not red

The architecture changes are straightforward: update color constants, modify hazard sprite rendering to use black with white eye holes for skulls, create fence sprite/rendering, and update laser beam color.

**Primary recommendation:** Update `C64_COLORS` constants to match authentic C64 palette, add fence rendering to main render loop, modify hazard sprite initialization to use black color with inverted skull eyes.

## Standard Stack

The established libraries/tools for this phase:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe color constants | Existing codebase pattern |
| HTML5 Canvas 2D | Native | Sprite and shape rendering | Already established |
| Existing SpriteRenderer | Local | Bitmask to ImageData | Proven pattern, handles multi-color |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | No new dependencies | Phase uses existing patterns |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hardcoded fence position | Level data decoration array | Over-engineering for static elements |
| Per-hazard color config | Global sprite cache colors | Complexity vs simplicity |

**Installation:**
```bash
# No new dependencies - phase uses existing stack
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── constants.ts           # MODIFY: Update C64_COLORS palette
├── sprites/
│   ├── HazardSprites.ts   # MODIFY: Update skull bitmask for eye holes
│   ├── FenceSprites.ts    # NEW: Fence bitmask data
│   └── SpriteRenderer.ts  # MODIFY: Add fence sprite cache, update hazard colors
├── engine/
│   └── Renderer.ts        # MODIFY: Add fence rendering in clear()
├── entities/
│   └── LaserBeam.ts       # MODIFY: Change color from red to blue
└── main.ts                # MODIFY: renderGameState() draws fences
```

### Pattern 1: C64 Authentic Color Palette

**What:** Replace current color constants with authentic C64 palette values from c64-wiki.

**When to use:** Any C64 recreation requiring visual accuracy.

**Example:**
```typescript
// src/constants.ts - UPDATED C64_COLORS
export const C64_COLORS = {
  // Core palette (from c64-wiki.com/wiki/Color)
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  RED: '#880000',
  CYAN: '#AAFFEE',
  PURPLE: '#CC44CC',
  GREEN: '#00CC55',
  BLUE: '#0000AA',
  YELLOW: '#EEEE77',
  ORANGE: '#DD8855',
  BROWN: '#664400',
  LIGHT_RED: '#FF7777',
  DARK_GREY: '#333333',
  GREY: '#777777',
  LIGHT_GREEN: '#AAFF66',
  LIGHT_BLUE: '#0088FF',
  LIGHT_GREY: '#BBBBBB',

  // Game-specific aliases (semantic names)
  BACKGROUND: '#BBBBBB',     // Light gray (was cyan #70A4B2)
  DARK_BACKGROUND: '#333333', // Dark grey for level 20
  FLOOR: '#00CC55',          // C64 green (grass)
  FENCE: '#664400',          // Brown
  HAZARD: '#000000',         // Black for skulls/spikes
  LASER: '#0000AA',          // Blue vertical bars
} as const;
```

### Pattern 2: Skull Sprite with Eye Holes

**What:** Invert skull rendering: black body with white eye holes (matching `snoopy_1.png`).

**When to use:** Skull hazard rendering.

**Example:**
```typescript
// src/sprites/HazardSprites.ts - UPDATED SKULL_SPRITE
// 0 = transparent, 1 = black (body), 2 = white (eyes)
export const SKULL_SPRITE_V2: string[] = [
  '0000111111110000',  // Row 0: top of head (black)
  '0001111111111000',  // Row 1
  '0011111111111100',  // Row 2
  '0111111111111110',  // Row 3
  '0111111111111110',  // Row 4
  '0111122112211110',  // Row 5: eyes (white holes = 2)
  '0111122112211110',  // Row 6: eyes
  '0111111111111110',  // Row 7
  '0111111111111110',  // Row 8
  '0011111111111100',  // Row 9
  '0011111111111100',  // Row 10
  '0001112112111000',  // Row 11: teeth hints
  '0001112112111000',  // Row 12
  '0000111111110000',  // Row 13
  '0000011111100000',  // Row 14
  '0000001111000000'   // Row 15: jaw
];

// In SpriteRenderer.ts - initHazardCache:
const skullSprite = createSpriteFromBitmask(
  SKULL_SPRITE_V2,
  C64_COLORS.WHITE,      // Fill color (for '2' pixels = eye holes)
  ctx,
  HAZARD_CONFIG.skull.width,
  HAZARD_CONFIG.skull.height,
  C64_COLORS.BLACK       // Outline color (for '1' pixels = body)
);
```

### Pattern 3: Fence Decoration Rendering

**What:** Draw brown wooden fences at fixed positions (left and right screen edges) as decorative elements.

**When to use:** All gameplay screens (not title screen).

**Example:**
```typescript
// src/sprites/FenceSprites.ts - NEW FILE
// Fence dimensions from screenshot analysis
export const FENCE_CONFIG = {
  width: 24,       // ~24px wide fence post assembly
  height: 40,      // Extends above and below ground line
  leftX: 0,        // Left edge
  rightX: 296,     // Right edge (320 - 24)
  topY: 120,       // Top of fence (above ground)
} as const;

// Simple fence bitmask (3 vertical posts with 2 horizontal rails)
// Analysis from snoopy_1.png shows: vertical posts with horizontal bars
export const FENCE_SPRITE: string[] = [
  // 24 wide x 40 tall - simplified representation
  // Each post is ~4px wide, gaps ~6px, rails ~4px thick
  '111100000011110000001111',  // Top rail
  '111100000011110000001111',
  '111100000011110000001111',
  '111100000011110000001111',
  '100100000010010000001001',  // Posts only
  '100100000010010000001001',
  // ... (abbreviated - full bitmask in implementation)
];

// Alternative: Render as fillRect shapes (simpler, exact)
export function renderFence(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number
): void {
  ctx.fillStyle = C64_COLORS.FENCE;

  const postWidth = 4;
  const railHeight = 4;
  const postSpacing = 8;

  // 3 vertical posts
  for (let i = 0; i < 3; i++) {
    const postX = x + i * postSpacing;
    ctx.fillRect(postX, y, postWidth, 40);
  }

  // 2 horizontal rails
  ctx.fillRect(x, y + 8, 20, railHeight);   // Upper rail
  ctx.fillRect(x, y + 24, 20, railHeight);  // Lower rail
}
```

### Pattern 4: Laser Beam Blue Color

**What:** Change laser beam from red to blue (`#0000AA`) matching `snoopy_2.png`, `snoopy_3.png`.

**When to use:** LaserBeam entity rendering.

**Example:**
```typescript
// src/entities/LaserBeam.ts - Updated render()
render(ctx: CanvasRenderingContext2D): void {
  if (this.isActive()) {
    // Active state: solid BLUE beam (was HAZARD_RED)
    ctx.fillStyle = C64_COLORS.LASER;  // #0000AA
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      this.height
    );
  } else if (this.isWarning()) {
    // Warning state: flashing blue (was red)
    const flash = Math.floor(this.timer / 100) % 2 === 0;
    if (flash) {
      ctx.fillStyle = C64_COLORS.LASER;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(
        Math.floor(this.x),
        Math.floor(this.y),
        this.width,
        this.height
      );
      ctx.globalAlpha = 1.0;
    }
  }
}
```

### Anti-Patterns to Avoid

- **Mixing old and new color constants:** Update ALL references to old color names simultaneously
- **Rendering fences over player:** Draw fences AFTER floor but BEFORE player/hazards (z-order)
- **Breaking existing hazard rendering:** Keep backward compatibility with binary bitmasks for spike (uses '1' only)
- **Hardcoding colors in render methods:** Use `C64_COLORS` constants everywhere

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Multi-color sprites | Separate ImageData layers | Existing ternary bitmask (0/1/2) | Phase 8 already implemented this |
| Sprite caching | Per-frame color conversion | Existing spriteCache Map | Performance, already working |
| Fence placement | Per-level fence config | Fixed constants | Fences are identical on all levels |

**Key insight:** Most work is updating constants and colors, not new rendering logic. The sprite system already supports multi-color bitmasks.

## Common Pitfalls

### Pitfall 1: Background Color Affects Readability
**What goes wrong:** Changing from cyan to light gray may affect visibility of white Snoopy sprite.
**Why it happens:** White on light gray has lower contrast than white on cyan.
**How to avoid:** The Snoopy sprite has a black outline (from Phase 8) which maintains visibility. Verify after change that outline is sufficient contrast.
**Warning signs:** Snoopy appears to "blend" into background during gameplay.

### Pitfall 2: Fence Overlaps Gameplay Area
**What goes wrong:** Fences block player movement or obscure hazards near screen edges.
**Why it happens:** Fence positioned in walkable area.
**How to avoid:** Place fence sprites at x=0 (left) and x=296 (right). Player starting X is 20, well clear of left fence. Level completion checks right edge passage.
**Warning signs:** Player gets stuck near edges, hazards hidden behind fence.

### Pitfall 3: Skull Eye Holes Wrong Size
**What goes wrong:** Skull eyes look like blobs or are invisible.
**Why it happens:** Bitmask '2' pixels for eyes not properly sized or placed.
**How to avoid:** Reference `snoopy_1.png` - eyes are ~2x2 pixel squares, centered in eye socket area (rows 5-6, columns 4-5 and 10-11).
**Warning signs:** Skull looks solid black or eyes are asymmetric.

### Pitfall 4: Z-Order Rendering Issues
**What goes wrong:** Fences render on top of player or HUD, or player renders behind ground.
**Why it happens:** Render call order incorrect.
**How to avoid:** Follow strict render order:
1. Background (clear)
2. Floor tiles
3. Fences (decorative, background layer)
4. Hazards
5. Dynamic entities
6. Player
7. HUD
**Warning signs:** Visual glitches where elements overlap incorrectly.

### Pitfall 5: Laser Beam Warning Color Mismatch
**What goes wrong:** Warning flash still shows red even after active color changed to blue.
**Why it happens:** Only active state color updated, warning state uses separate color reference.
**How to avoid:** Update BOTH active and warning color references in LaserBeam.ts.
**Warning signs:** Laser flashes red then appears blue (jarring transition).

## Code Examples

Verified patterns based on codebase analysis and C64 color reference:

### Complete Updated Constants

```typescript
// src/constants.ts - FULL UPDATED C64_COLORS
export const C64_COLORS = {
  // Authentic C64 palette (from c64-wiki.com)
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  RED: '#880000',
  CYAN: '#AAFFEE',
  PURPLE: '#CC44CC',
  GREEN: '#00CC55',
  BLUE: '#0000AA',
  YELLOW: '#EEEE77',
  ORANGE: '#DD8855',
  BROWN: '#664400',
  LIGHT_RED: '#FF7777',
  DARK_GREY: '#333333',
  GREY: '#777777',
  LIGHT_GREEN: '#AAFF66',
  LIGHT_BLUE: '#0088FF',
  LIGHT_GREY: '#BBBBBB',

  // Game-specific (semantic aliases)
  BACKGROUND: '#BBBBBB',      // Light gray background
  DARK_BACKGROUND: '#333333', // Level 20 dark mode
  FLOOR: '#00CC55',           // Green grass
  FENCE: '#664400',           // Brown wooden fence
  HAZARD: '#000000',          // Black hazards
  LASER: '#0000AA',           // Blue laser beams

  // Legacy aliases (for backward compatibility during transition)
  HAZARD_RED: '#880000',      // Keep for any other red hazards
  HAZARD_PURPLE: '#CC44CC',   // Keep for any purple elements
} as const;
```

### Fence Rendering Function

```typescript
// src/sprites/FenceSprites.ts - NEW FILE
import { C64_COLORS, SCREEN } from '../constants';

export const FENCE_CONFIG = {
  // Position constants (native 320x200 resolution)
  LEFT_X: 0,
  RIGHT_X: 296,           // 320 - fence width
  WIDTH: 24,
  TOP_Y: 120,             // Start above ground line (GROUND_Y = 160)
  BOTTOM_Y: 200,          // Extend to bottom of screen
} as const;

/**
 * Render wooden fence at given X position
 * Fence design: 3 vertical posts with 2 horizontal rails
 * Based on visual analysis of Screenshots/snoopy_1.png
 */
export function renderFence(
  ctx: CanvasRenderingContext2D,
  x: number
): void {
  ctx.fillStyle = C64_COLORS.FENCE;  // Brown #664400

  // Configuration based on screenshot pixel analysis
  const postWidth = 4;
  const postGap = 6;
  const railHeight = 4;
  const fenceTop = FENCE_CONFIG.TOP_Y;
  const fenceHeight = SCREEN.GAME_HEIGHT - fenceTop;

  // 3 vertical posts
  for (let i = 0; i < 3; i++) {
    const postX = x + (i * (postWidth + postGap));
    ctx.fillRect(postX, fenceTop, postWidth, fenceHeight);
  }

  // 2 horizontal rails (connecting posts)
  const railWidth = 2 * postWidth + 2 * postGap; // Spans all 3 posts
  const topRailY = fenceTop + 8;
  const bottomRailY = fenceTop + 28;

  ctx.fillRect(x, topRailY, railWidth, railHeight);
  ctx.fillRect(x, bottomRailY, railWidth, railHeight);
}

/**
 * Render both left and right fences
 */
export function renderFences(ctx: CanvasRenderingContext2D): void {
  renderFence(ctx, FENCE_CONFIG.LEFT_X);
  renderFence(ctx, FENCE_CONFIG.RIGHT_X);
}
```

### Updated Skull Sprite with Eye Holes

```typescript
// src/sprites/HazardSprites.ts - UPDATED SKULL_SPRITE
// Ternary bitmask: 0=transparent, 1=black body, 2=white eye holes
export const SKULL_SPRITE: string[] = [
  '0000111111110000',  // Row 0: top of head
  '0001111111111000',  // Row 1
  '0011111111111100',  // Row 2
  '0111111111111110',  // Row 3
  '0111111111111110',  // Row 4
  '0111122112211110',  // Row 5: eyes (2 = white holes)
  '0111122112211110',  // Row 6: eyes
  '0111111111111110',  // Row 7
  '0111111111111110',  // Row 8
  '0011111111111100',  // Row 9
  '0011111111111100',  // Row 10
  '0001111111111000',  // Row 11: mouth area
  '0001112112111000',  // Row 12: teeth hint
  '0000111111110000',  // Row 13
  '0000011111100000',  // Row 14
  '0000001111000000'   // Row 15: jaw
];
```

### Updated Hazard Cache Initialization

```typescript
// src/sprites/SpriteRenderer.ts - UPDATED initHazardCache
export function initHazardCache(ctx: CanvasRenderingContext2D): void {
  // Spike: solid black triangle (uses '1' pixels only, no outline needed)
  const spikeSprite = createSpriteFromBitmask(
    SPIKE_SPRITE,
    C64_COLORS.HAZARD,    // Black fill for spikes
    ctx,
    HAZARD_CONFIG.spike.width,
    HAZARD_CONFIG.spike.height
  );
  spriteCache.set('SPIKE', spikeSprite);

  // Skull: black body (1) with white eye holes (2)
  const skullSprite = createSpriteFromBitmask(
    SKULL_SPRITE,
    C64_COLORS.WHITE,     // Fill color = white (for '2' eye pixels)
    ctx,
    HAZARD_CONFIG.skull.width,
    HAZARD_CONFIG.skull.height,
    C64_COLORS.HAZARD     // Outline color = black (for '1' body pixels)
  );
  spriteCache.set('SKULL', skullSprite);
}
```

### Updated Main Render Function

```typescript
// src/main.ts - UPDATED renderGameState to include fences
import { renderFences } from './sprites/FenceSprites';

function renderGameState(ctx: CanvasRenderingContext2D): void {
  // 1. Background
  const bgColor = levelManager.currentLevel.darkMode
    ? C64_COLORS.DARK_BACKGROUND
    : C64_COLORS.BACKGROUND;  // Now light gray #BBBBBB
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // 2. Top bar (HUD area)
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.TOP_BAR_HEIGHT);

  // 3. Floor tiles
  ctx.fillStyle = C64_COLORS.FLOOR;  // Green #00CC55
  const layout = levelManager.layout;
  for (let i = 0; i < layout.length; i++) {
    if (layout[i] !== 0) {
      const tileX = i * SCREEN.TILE_WIDTH;
      ctx.fillRect(
        tileX,
        SCREEN.GROUND_Y,
        SCREEN.TILE_WIDTH,
        SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y
      );
    }
  }

  // 4. Fences (decorative, behind gameplay elements)
  renderFences(ctx);

  // 5. Hazards
  for (const hazard of hazards) {
    hazard.render(ctx);
  }

  // 6. Dynamic entities
  const dynamicEntitiesToRender = levelManager.getDynamicEntities();
  for (const entity of dynamicEntitiesToRender) {
    entity.render(ctx);
  }

  // 7. Player
  if (player.isVisible() && !levelManager.currentLevel.hidePlayer) {
    const sprite = getPlayerSprite(player.state, player.facingRight, player.walkFrame);
    renderSprite(ctx, sprite, player.x, player.y, player.isFlipped());
  }

  // 8. HUD
  renderHUD(ctx, gameState.lives, gameState.score, levelManager.currentLevel.name,
            gameState.loopCount, levelManager.levelNumber);
}
```

## Visual Reference Analysis

Based on examination of reference screenshots:

### Color Analysis from Screenshots

| Element | Screenshot | Current Code | Correct C64 Value |
|---------|------------|--------------|-------------------|
| Background | `snoopy_1.png` | `#70A4B2` (cyan) | `#BBBBBB` (light gray) |
| Floor/Grass | `snoopy_1.png` | `#A8E72E` | `#00CC55` (C64 green) |
| Skulls | `snoopy_1.png` | White (`#FFFFFF`) | Black (`#000000`) with white eyes |
| Spikes | `snoopy_6.png` | White (`#FFFFFF`) | Black (`#000000`) |
| Laser beams | `snoopy_2.png` | Red (`#880000`) | Blue (`#0000AA`) |
| Fences | `snoopy_1.png` | Not implemented | Brown (`#664400`) |

### Fence Measurements from `snoopy_1.png`

| Property | Estimated Value |
|----------|-----------------|
| Width | ~24px |
| Height | ~40px (extends below ground line) |
| Left position | x=0 |
| Right position | x=296 (screen edge) |
| Structure | 3 vertical posts, 2 horizontal rails |
| Color | Brown (C64 brown #664400) |

### Skull Details from `snoopy_1.png`

| Feature | Observation |
|---------|-------------|
| Body color | Solid black |
| Eye holes | White, ~2x2 pixels each |
| Eye position | Symmetric, rows 5-6 |
| Overall size | 16x16 pixels (no change needed) |

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Cyan background | Light gray background | Phase 9 | Matches original |
| White hazards | Black hazards | Phase 9 | Matches original |
| Red lasers | Blue lasers | Phase 9 | Matches original |
| No fences | Brown fences at edges | Phase 9 | Visual parity |

**Deprecated/outdated:**
- `C64_COLORS.BACKGROUND` as `#70A4B2` - Replace with `#BBBBBB`
- `C64_COLORS.FLOOR` as `#A8E72E` - Replace with `#00CC55`
- White hazard sprite initialization - Use black with white eye holes

## Open Questions

Things that require user verification or further investigation:

1. **Exact Fence Dimensions**
   - What we know: Fences appear at both screen edges in all gameplay screenshots
   - What's unclear: Exact pixel width/height (estimate: 24x40)
   - Recommendation: Implement with estimated dimensions, adjust during Phase 11 verification

2. **Spike Appearance**
   - What we know: Spikes should be solid black triangles
   - What's unclear: Whether current spike bitmask shape is accurate
   - Recommendation: Keep current triangle shape, just change color to black

3. **Floor Color Exact Shade**
   - What we know: Should be C64 green
   - What's unclear: Whether current `#A8E72E` or C64 palette `#00CC55` is more accurate
   - Recommendation: Use authentic C64 green `#00CC55`

4. **Pillar/Laser Distinction**
   - What we know: Screenshots show blue vertical bars (lasers) different from black pillars
   - What's unclear: Whether current pillar rendering (black fillRect) needs any change
   - Recommendation: Pillars stay black, only laser beams become blue

## Sources

### Primary (HIGH confidence)
- **C64-Wiki Color Page** (https://www.c64-wiki.com/wiki/Color) - Authentic C64 palette values
- **Reference Screenshots Analysis**:
  - `Screenshots/snoopy_1.png` - Skulls (black), fences (brown), background (gray), floor (green)
  - `Screenshots/snoopy_2.png` - Laser beams (blue vertical bars)
  - `Screenshots/snoopy_3.png` - Laser beams (blue), fences consistent
  - `Screenshots/snoopy_6.png` - Spikes (black triangles)
- **Existing Codebase**:
  - `src/constants.ts` - Current C64_COLORS definition
  - `src/sprites/SpriteRenderer.ts` - Multi-color bitmask support (already implemented)
  - `src/sprites/HazardSprites.ts` - Current hazard bitmasks

### Secondary (MEDIUM confidence)
- Phase 8 Research (`08-RESEARCH.md`) - Ternary bitmask pattern documentation
- Visual pixel counting from screenshots (approximate measurements)

### Tertiary (LOW confidence)
- Fence exact dimensions (estimated from screenshots, may need adjustment)

## Metadata

**Confidence breakdown:**
- Color palette: HIGH - C64-Wiki provides authoritative hex values
- Hazard colors: HIGH - Clear visual evidence in screenshots
- Fence design: MEDIUM - Estimated from screenshots, structure clear but exact pixels uncertain
- Laser color: HIGH - Clear blue bars visible in `snoopy_2.png`, `snoopy_3.png`
- Architecture: HIGH - Uses existing patterns from Phase 8

**Research date:** 2026-01-26
**Valid until:** 60 days (color palette is stable, fence dimensions may need Phase 11 adjustment)
