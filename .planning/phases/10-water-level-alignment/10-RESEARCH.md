# Phase 10: Water + Level Layout Alignment - Research

**Researched:** 2026-01-26
**Domain:** Canvas 2D Rendering, Level Data Alignment, C64 Visual Verification
**Confidence:** HIGH

## Summary

Phase 10 adds water visuals to pit areas and verifies level layouts match original C64 screenshots. Analysis of reference screenshots (`snoopy_4.png`, `snoopy_5.png`, `snoopy_7.png`) reveals:

1. **Water rendering**: Pit areas display blue water fill below the ground line, creating a visual indicator that the pit is hazardous. Water appears as a solid blue rectangle extending from ground level to the bottom of the screen.

2. **Wooden platforms over water**: Levels 6-8 feature brown log platforms floating over water pits. These are already implemented as `MovingPlatform` entities with brown coloring (#8B4513), which matches the original visual style.

3. **Level layout verification**: Level 1's pit spans columns 4-5 (currently implemented). Level 5's skulls need position verification. Water levels (6-8) have specific pit and platform configurations that need audit against screenshots.

4. **HUD alignment**: Current HUD uses 8px monospace font. Original screenshots show similar styling - verification needed for exact positioning.

The implementation approach is straightforward:
- Add water rendering in `renderGameState()` for pit areas (layout[i] === 0)
- Render water BEFORE floor, so floor tiles cover water at edges
- Audit each level's layout array against reference screenshots
- Adjust any misaligned positions

**Primary recommendation:** Add water rendering as a simple blue `fillRect` for pit tiles, rendered before floor tiles in the render order. Then systematically audit levels 1-8 against screenshots and adjust layout/entity positions as needed.

## Standard Stack

The established libraries/tools for this phase:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe level data | Existing codebase pattern |
| HTML5 Canvas 2D | Native | Rectangle rendering | Already established |
| Existing C64_COLORS | Local | Blue water color constant | Phase 9 established palette |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | No new dependencies | Phase uses existing patterns |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Simple fillRect water | Animated wave sprites | Over-engineering for static C64 look |
| Per-level water config | Global water render for all pits | Simplicity - all pits get water |

**Installation:**
```bash
# No new dependencies - phase uses existing stack
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── constants.ts           # MODIFY: Add WATER color constant if needed
├── main.ts                # MODIFY: Add water rendering in renderGameState()
├── data/levels.ts         # MODIFY: Adjust layout arrays after audit
├── ui/HUD.ts              # VERIFY: Font and positioning
└── systems/LevelManager.ts # NO CHANGE: Layout access already works
```

### Pattern 1: Water Rendering for Pit Areas

**What:** Render blue water rectangles in pit areas (layout[i] === 0) before floor tiles.

**When to use:** All gameplay rendering where pits exist.

**Example:**
```typescript
// In main.ts renderGameState(), BEFORE floor rendering:

// Draw water in pit areas (FIRST - floor will overlay at edges)
ctx.fillStyle = C64_COLORS.BLUE;  // Or C64_COLORS.WATER if added
const layout = levelManager.layout;
for (let i = 0; i < layout.length; i++) {
  if (layout[i] === 0) {  // Pit tile
    const tileX = i * SCREEN.TILE_WIDTH;
    // Water fills from ground level to bottom of screen
    ctx.fillRect(
      tileX,
      SCREEN.GROUND_Y,
      SCREEN.TILE_WIDTH,
      SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y
    );
  }
}

// THEN draw floor tiles (solid ground)
ctx.fillStyle = C64_COLORS.FLOOR;
for (let i = 0; i < layout.length; i++) {
  if (layout[i] !== 0) {  // Solid floor
    const tileX = i * SCREEN.TILE_WIDTH;
    ctx.fillRect(
      tileX,
      SCREEN.GROUND_Y,
      SCREEN.TILE_WIDTH,
      SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y
    );
  }
}
```

### Pattern 2: Level Layout Audit Process

**What:** Systematic verification of each level's layout array against original screenshots.

**When to use:** Once per level, comparing pixel positions.

**Example:**
```typescript
// Level audit checklist:
// 1. Load game, navigate to level
// 2. Take screenshot or compare visually with Screenshots/snoopy_X.png
// 3. Verify:
//    - Pit positions (columns)
//    - Hazard X coordinates
//    - Platform start/end positions
// 4. Document discrepancies
// 5. Update levels.ts with corrections

// Example Level 1 current:
layout: [1, 1, 1, 1, 0, 0, 1, 1, 1, 1]  // Pit in columns 4-5
// Vs snoopy_7.png - appears to match (pit roughly center-right)
```

### Pattern 3: Z-Order for Water and Platforms

**What:** Correct render order ensures water shows through pit, platforms appear above water.

**When to use:** All water level rendering.

**Render Order:**
```
1. Background (clear with BACKGROUND color)
2. Top bar (black HUD area)
3. Water fill (BLUE for pit tiles) <- NEW
4. Floor tiles (GREEN for solid tiles)
5. Fences (decorative)
6. Static hazards (skulls, spikes)
7. Dynamic entities (platforms, lasers, elevators)
8. Player sprite
9. HUD text
```

### Anti-Patterns to Avoid

- **Rendering water AFTER floor:** Water would cover floor edges incorrectly
- **Per-pit configuration:** All pits should render identically (C64 had consistent water)
- **Animated water:** Original had static blue fill, not waves
- **Changing layout values:** Keep 0=pit, 1=solid semantic - just render water for 0s

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Blue color value | New hex color | C64_COLORS.BLUE (#0000AA) | Phase 9 already defined palette |
| Pit detection | New pit detection | layout[i] === 0 | Existing convention |
| Tile width | Hardcode 32 | SCREEN.TILE_WIDTH | Existing constant |

**Key insight:** Water rendering is a simple visual addition to existing pit rendering logic. No new systems needed.

## Common Pitfalls

### Pitfall 1: Water Renders Over Floor Edges
**What goes wrong:** Water bleeds into adjacent solid floor tiles.
**Why it happens:** Rendering water after floor, or not using exact tile boundaries.
**How to avoid:** Render water FIRST, then floor on top. Use exact `tileX = i * SCREEN.TILE_WIDTH` calculations.
**Warning signs:** Blue pixels visible where green floor should be.

### Pitfall 2: Platform Color Mismatch Over Water
**What goes wrong:** Moving platforms don't contrast well against blue water.
**Why it happens:** Platform color (#8B4513 brown) may need verification.
**How to avoid:** Compare MovingPlatform render color against snoopy_4.png/snoopy_5.png. Brown logs should be clearly visible over blue.
**Warning signs:** Platforms hard to see or blend with water.

### Pitfall 3: Layout Array Index Off-by-One
**What goes wrong:** Pit appears one column left/right of expected position.
**Why it happens:** Confusing 0-indexed array with visual column position.
**How to avoid:** Layout[0] = leftmost column (x=0-31), Layout[9] = rightmost (x=288-319).
**Warning signs:** Pit doesn't align with screenshot when comparing.

### Pitfall 4: HUD Font Mismatch
**What goes wrong:** HUD text looks different from original screenshots.
**Why it happens:** Font size, family, or positioning differs.
**How to avoid:** Current `HUD.FONT = '8px monospace'` should be close. Verify against snoopy_8.png (title screen) for text style.
**Warning signs:** Text appears larger/smaller or different typeface than original.

### Pitfall 5: Modifying Working Physics
**What goes wrong:** Pit collision behavior changes when adding water visuals.
**Why it happens:** Accidentally changing layout values or collision logic.
**How to avoid:** Water is VISUAL ONLY. Don't modify `isOverPit()` or floor collision. The layout array semantic (0=pit) stays exactly the same.
**Warning signs:** Player can suddenly walk on water, or falls through solid floor.

## Code Examples

Verified patterns based on codebase analysis:

### Complete Water Rendering Integration

```typescript
// src/main.ts - UPDATED renderGameState function

function renderGameState(ctx: CanvasRenderingContext2D): void {
  // 1. Background
  const bgColor = levelManager.currentLevel.darkMode
    ? C64_COLORS.DARK_BACKGROUND
    : C64_COLORS.BACKGROUND;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // 2. Top bar (HUD area - always black)
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.TOP_BAR_HEIGHT);

  // 3. Water in pit areas (render BEFORE floor)
  ctx.fillStyle = C64_COLORS.BLUE;  // #0000AA
  const layout = levelManager.layout;
  for (let i = 0; i < layout.length; i++) {
    if (layout[i] === 0) {  // Pit tile
      const tileX = i * SCREEN.TILE_WIDTH;
      ctx.fillRect(
        tileX,
        SCREEN.GROUND_Y,
        SCREEN.TILE_WIDTH,
        SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y
      );
    }
  }

  // 4. Floor tiles (solid ground - rendered OVER water)
  ctx.fillStyle = C64_COLORS.FLOOR;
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

  // 5. Fences (decorative, behind gameplay elements)
  renderFences(ctx);

  // 6-9. Hazards, dynamic entities, player, HUD (unchanged)
  // ... existing code
}
```

### Optional: Add WATER Semantic Color

```typescript
// src/constants.ts - OPTIONAL addition to C64_COLORS

export const C64_COLORS = {
  // ... existing colors ...

  // Semantic aliases
  BACKGROUND: '#BBBBBB',
  FLOOR: '#00CC55',
  FENCE: '#664400',
  HAZARD: '#000000',
  LASER: '#0000AA',
  WATER: '#0000AA',    // NEW - same as BLUE, semantic name
} as const;
```

### Level Layout Audit Template

```typescript
// Level audit documentation format:

/**
 * LEVEL 1: "LOOK OUT SNOOPY"
 * Reference: snoopy_7.png
 *
 * Current layout: [1, 1, 1, 1, 0, 0, 1, 1, 1, 1]
 *
 * Visual analysis:
 * - Pit appears in center-right area
 * - Approximately 2 tiles wide
 * - Columns 4-5 (0-indexed) = x: 128-191
 *
 * Status: MATCHES (no change needed)
 */

/**
 * LEVEL 5: "BEWARE SNOOPY"
 * Reference: snoopy_1.png
 *
 * Current entities:
 *   { type: 'SKULL', x: 80 },
 *   { type: 'SKULL', x: 140 },
 *   { type: 'SKULL', x: 200 },
 *   { type: 'SKULL', x: 260 }
 *
 * Visual analysis from screenshot:
 * - 4 skulls visible
 * - Spaced roughly evenly across screen
 * - Bottom row: ~x=60, ~x=200
 * - Top row: ~x=100-120, ~x=230-250
 *
 * Status: VERIFY positions - may need adjustment
 */

/**
 * LEVELS 6-8: Water levels
 * Reference: snoopy_4.png, snoopy_5.png
 *
 * Level 6 layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] (no pits currently)
 * Level 7 layout: [1, 1, 0, 0, 0, 0, 1, 1, 1, 1] (pit columns 2-5)
 * Level 8 layout: [1, 1, 0, 0, 0, 0, 0, 0, 1, 1] (pit columns 2-7)
 *
 * Visual analysis from screenshots:
 * - snoopy_4.png: Shows water pit with log platform, pit ~center
 * - snoopy_5.png: Shows wider water area with log platforms
 *
 * Status: VERIFY pit positions match screenshots
 */
```

## Visual Reference Analysis

Based on examination of reference screenshots:

### Water Level Screenshots

| Screenshot | Level | Water Position | Platform Position | Notes |
|------------|-------|----------------|-------------------|-------|
| snoopy_4.png | ~Level 6-7 | Center pit, ~4 tiles wide | Single brown log mid-pit | Snoopy standing on log |
| snoopy_5.png | ~Level 6-8 | Left-center pit, ~5 tiles wide | Brown log left side of pit | Snoopy jumping |
| snoopy_7.png | Level 1 | Center-right pit, ~2 tiles wide | N/A (no platforms) | Demonstrates pit without water in current impl |

### Color Values from Screenshots

| Element | Screenshot | C64_COLORS Value | Match Status |
|---------|------------|------------------|--------------|
| Water | snoopy_4.png, snoopy_5.png | BLUE: #0000AA | Correct (dark blue) |
| Log platform | snoopy_4.png | MovingPlatform: #8B4513 | VERIFY (may need darker) |
| Floor | All | FLOOR: #00CC55 | Correct (green) |
| Background | All | BACKGROUND: #BBBBBB | Correct (light gray) |

### Level 1 Layout Analysis (snoopy_7.png)

From the screenshot:
- Floor visible: columns 0-3 (left side), columns 6-9 (right side)
- Pit: columns 4-5 (center-right)
- Current layout: `[1, 1, 1, 1, 0, 0, 1, 1, 1, 1]` - **MATCHES**

### Level 5 Skull Analysis (snoopy_1.png)

From the screenshot:
- 4 skulls visible at different positions
- One floating above, others on/near ground level
- Positions appear roughly: x=60, x=130, x=200, x=260
- Current: `[80, 140, 200, 260]` - close but first skull may need adjustment

### HUD Analysis (snoopy_8.png - title screen)

The title screen shows text styling:
- Uppercase text
- Monospace-style font
- White text on dark/gray background
- Current `8px monospace` appears appropriate

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pits render as empty gaps | Pits will show blue water | Phase 10 | Visual completeness |
| Estimated level positions | Audited against screenshots | Phase 10 | Visual accuracy |

**Deprecated/outdated:**
- Empty pit rendering (Phase 10 adds water fill)

## Open Questions

Things that require verification during implementation:

1. **Exact Log Platform Color**
   - What we know: Original shows brown logs on blue water
   - What's unclear: Whether current #8B4513 is exact match
   - Recommendation: Compare rendered platform against snoopy_4.png, adjust if needed

2. **Level 6 Pit Configuration**
   - What we know: Level 6 currently has `[1,1,1,1,1,1,1,1,1,1]` (no pits)
   - What's unclear: Screenshots show water levels - is Level 6 actually a water level?
   - Recommendation: Verify Level 6 gameplay against original, may need layout change

3. **Skull Vertical Positions**
   - What we know: snoopy_1.png shows skulls at varying heights
   - What's unclear: Whether current skull Y positioning is accurate
   - Recommendation: Static hazards currently use ground level Y - may need y-offset support

4. **HUD Stage Number Positioning**
   - What we know: Current HUD shows "STAGE X" after lives
   - What's unclear: Whether original had this, or just level name
   - Recommendation: Compare against original HUD, may remove STAGE display

## Sources

### Primary (HIGH confidence)
- **Reference Screenshots Analysis**:
  - `Screenshots/snoopy_4.png` - Water level with log platform
  - `Screenshots/snoopy_5.png` - Water level with wider pit
  - `Screenshots/snoopy_7.png` - Level 1 pit (no water in original?)
  - `Screenshots/snoopy_1.png` - Level 5 skull positions
- **Existing Codebase**:
  - `src/main.ts` - Current renderGameState() implementation
  - `src/data/levels.ts` - Current level layouts
  - `src/constants.ts` - C64_COLORS.BLUE = #0000AA

### Secondary (MEDIUM confidence)
- Phase 9 Research - Color palette decisions
- Visual pixel analysis from screenshots (approximate measurements)

### Tertiary (LOW confidence)
- Exact skull Y-positions (needs gameplay verification)
- Whether all pits should have water (may be level-specific)

## Metadata

**Confidence breakdown:**
- Water rendering: HIGH - Simple fillRect addition, clear visual reference
- Level 1 layout: HIGH - Screenshot clearly shows pit position matches
- Level 5-8 layouts: MEDIUM - Need visual verification during implementation
- HUD alignment: MEDIUM - Current style close, may need minor tweaks
- Platform color: LOW - May need adjustment after visual comparison

**Research date:** 2026-01-26
**Valid until:** 30 days (visual audit results may inform adjustments)
