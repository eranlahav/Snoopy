# Phase 13: Stage 1-3 Corrections - Research

**Researched:** 2026-01-28
**Domain:** Level layout corrections, C64 visual accuracy
**Confidence:** HIGH

## Summary

This phase corrects the visual layout and entity positioning in stages 1-3 to match the original C64 game based on screenshot analysis. The research compared current implementation in `src/data/levels.ts` against reference screenshots to identify specific discrepancies.

Key corrections needed:
1. **Stage 1**: Floor gap must be centered (~column 4-5), and fences must be inset from screen edges (x=32 and x=288 instead of x=0 and x=301)
2. **Stage 2**: Spikes need repositioning (x=80, 160, 240) and correct dimensions (32x16 instead of 16x8)
3. **Stage 3**: This level does NOT currently exist in the original stages 1-3 - but Level 7/8 water levels need to add brown raft with black support posts

**Primary recommendation:** Modify `src/data/levels.ts` for layout/entity positioning, `src/sprites/FenceSprites.ts` for fence X positions, and `src/sprites/HazardSprites.ts` for spike dimensions.

## Screenshot Analysis

### Stage 1 Reference (Screenshots/stage 1.png)

Visual audit of the original C64 screenshot reveals:

| Element | Screenshot Position | Current Implementation | Required Change |
|---------|---------------------|----------------------|-----------------|
| Floor gap | Center of screen, ~40px wide | Columns 4-5 (x=128-191) | Move to columns 4-5 centered (~x=140-180) |
| Left fence | Inset from left edge (~32px from left) | x=0 (FENCE_CONFIG.LEFT_X) | x=32 |
| Right fence | Inset from right edge (~32px from right) | x=301 (FENCE_CONFIG.RIGHT_X) | x=288 |
| Snoopy | Standing on left floor section | Correct starting position | No change |

**Gap calculation from screenshot:**
- Screen width: 320px
- Gap appears roughly centered, spanning ~40-50px
- Columns 4-5 at 32px per tile = x=128 to x=192 (64px)
- Current implementation has pit in columns 4-5, but gap may need adjustment to be narrower

### Stage 2 Reference (Screenshots/stage 2.png)

Visual audit reveals THREE triangular black spikes on a solid floor:

| Element | Screenshot Position | Current Implementation | Required Change |
|---------|---------------------|----------------------|-----------------|
| Spike 1 | ~x=80 (left third) | x=80 | Correct |
| Spike 2 | ~x=160 (center) | x=144 | Move to x=160 |
| Spike 3 | ~x=240 (right third) | x=208 | Move to x=240 |
| Spike dimensions | Wider triangles (~32px wide, ~16px tall) | 16x8 | Change to 32x16 |
| Floor | Solid across entire screen | Solid `[1,1,1,1,1,1,1,1,1,1]` | Correct |

**Spike observation:** The spikes in the screenshot appear wider and taller than current 16x8 implementation. They look approximately 2x the current size (32x16).

### Stage 3 Reference (Screenshots/stage 3.png)

This is the WATER LEVEL showing a raft crossing over blue water:

| Element | Screenshot Position | Current Implementation | Required Change |
|---------|---------------------|----------------------|-----------------|
| Water | Blue (#5050F0 or similar) fills pit area | Implemented as C64_COLORS.WATER (#0000AA) | May need color adjustment to lighter blue |
| Raft | Brown rectangular platform over water | Brown platform via MovingPlatform | Correct |
| Support posts | Two black vertical posts at water edges | NOT IMPLEMENTED | Add black pillars/posts at water edges |
| Left fence | Inset from edge | Per FenceSprites.ts | Same adjustment as Stage 1 |
| Right fence | Inset from edge | Per FenceSprites.ts | Same adjustment as Stage 1 |

**Important discovery:** Current game Level 3 ("TAKE CARE SNOOPY") has pillars from top/bottom, not water with a raft. The screenshot shows a WATER LEVEL which matches Level 7/8 patterns. This suggests either:
- The level ordering differs from original
- Stage 3 should have water + raft (hasWater: true)

## Current Implementation Analysis

### src/data/levels.ts - Level Definitions

```typescript
// Level 1: Current
{
  id: 1,
  name: 'LOOK OUT SNOOPY',
  layout: [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],  // Pit in columns 4-5
  entities: []
}

// Level 2: Current
{
  id: 2,
  name: 'JUMPING SNOOPY',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
  entities: [
    { type: 'SPIKE', x: 80 },   // Column ~2.5
    { type: 'SPIKE', x: 144 },  // Column ~4.5 - WRONG
    { type: 'SPIKE', x: 208 }   // Column ~6.5 - WRONG
  ]
}

// Level 3: Current (DOES NOT MATCH screenshot - has pillars, not water)
{
  id: 3,
  name: 'TAKE CARE SNOOPY',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
  entities: [
    { type: 'PILLAR', x: 100, height: 80, from: 'TOP' },
    { type: 'PILLAR', x: 200, height: 60, from: 'BOTTOM' }
  ]
}
```

### src/sprites/FenceSprites.ts - Fence Positions

```typescript
export const FENCE_CONFIG = {
  LEFT_X: 0,           // CURRENT: At screen edge
  RIGHT_X: 301,        // CURRENT: At screen edge (320 - 19)
  TOP_Y: 140,          // Correct vertical position
} as const;
```

**Required changes:**
- LEFT_X: 0 -> 32 (inset from left edge)
- RIGHT_X: 301 -> 288 (inset from right edge, 320 - 32 = 288)

### src/sprites/HazardSprites.ts - Spike Dimensions

```typescript
export const HAZARD_CONFIG = {
  spike: {
    width: 16,   // CURRENT: 16px
    height: 8    // CURRENT: 8px
  },
  // ...
}
```

**Required changes:**
- width: 16 -> 32 (match screenshot proportions)
- height: 8 -> 16 (match screenshot proportions)

### SPIKE_SPRITE Bitmask

The current 16x8 bitmask needs to be expanded to 32x16:

```typescript
// Current 16x8 spike
export const SPIKE_SPRITE: string[] = [
  '0000000110000000',  // Row 0
  // ... 8 rows total
];

// Required 32x16 spike - double width and height
```

## Gap Analysis

### Stage 1 Gaps

| ID | Issue | Current | Required | File |
|----|-------|---------|----------|------|
| STG1-01 | Floor gap position | Columns 4-5 | Verify center alignment (~140-180) | levels.ts |
| STG1-02 | Fence X positions | x=0, x=301 | x=32, x=288 | FenceSprites.ts |

### Stage 2 Gaps

| ID | Issue | Current | Required | File |
|----|-------|---------|----------|------|
| STG2-01 | Spike positions | 80, 144, 208 | 80, 160, 240 | levels.ts |
| STG2-02 | Spike dimensions | 16x8 | 32x16 | HazardSprites.ts |

### Stage 3 Gaps

| ID | Issue | Current | Required | File |
|----|-------|---------|----------|------|
| STG3-01 | Level type mismatch | Pillars (no water) | Water level with raft | levels.ts |
| STG3-02 | Water color | #0000AA | Lighter blue (~#5050F0) | constants.ts |
| STG3-03 | Support posts | Not implemented | Black posts at water edges | New rendering code |

## Technical Approach

### Pattern 1: Fence Position Update

**What:** Update FENCE_CONFIG to inset fences from screen edges
**File:** `src/sprites/FenceSprites.ts`
**Example:**
```typescript
export const FENCE_CONFIG = {
  LEFT_X: 32,          // Inset 32px from left edge
  RIGHT_X: 288,        // Inset 32px from right edge (320 - 32)
  TOP_Y: 140,          // Unchanged
} as const;
```

### Pattern 2: Spike Dimension Update

**What:** Increase spike dimensions and update bitmask
**File:** `src/sprites/HazardSprites.ts`
**Example:**
```typescript
// Updated 32x16 spike bitmask
export const SPIKE_SPRITE: string[] = [
  '00000000000001100000000000000000',  // Row 0: tip
  '00000000000011110000000000000000',  // Row 1
  '00000000000111111000000000000000',  // Row 2
  '00000000001111111100000000000000',  // Row 3
  '00000000011111111110000000000000',  // Row 4
  '00000000111111111111000000000000',  // Row 5
  '00000001111111111111100000000000',  // Row 6
  '00000011111111111111110000000000',  // Row 7
  '00000111111111111111111000000000',  // Row 8
  '00001111111111111111111100000000',  // Row 9
  '00011111111111111111111110000000',  // Row 10
  '00111111111111111111111111000000',  // Row 11
  '01111111111111111111111111100000',  // Row 12
  '11111111111111111111111111110000',  // Row 13
  '11111111111111111111111111111100',  // Row 14
  '11111111111111111111111111111111',  // Row 15: base
];

export const HAZARD_CONFIG = {
  spike: {
    width: 32,
    height: 16
  },
  // ...
};
```

### Pattern 3: Level 2 Spike Repositioning

**What:** Update spike x-coordinates in Level 2
**File:** `src/data/levels.ts`
**Example:**
```typescript
{
  id: 2,
  name: 'JUMPING SNOOPY',
  hint: 'Time your jumps',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  entities: [
    { type: 'SPIKE', x: 80 },   // Left third
    { type: 'SPIKE', x: 160 },  // Center
    { type: 'SPIKE', x: 240 }   // Right third
  ]
}
```

### Pattern 4: Level 3 Water Conversion

**What:** Convert Level 3 from pillars to water level with raft
**File:** `src/data/levels.ts`
**Example:**
```typescript
{
  id: 3,
  name: 'TAKE CARE SNOOPY',
  hint: 'Watch the raft',
  layout: [1, 1, 0, 0, 0, 0, 1, 1, 1, 1],  // Water pit
  entities: [
    { type: 'MOVING_PLATFORM', x: 120, y: 140, width: 48, height: 10,
      startX: 64, endX: 192, speed: 1.5, direction: 'horizontal' }
  ],
  hasWater: true
}
```

### Pattern 5: Water Support Posts

**What:** Add black vertical posts at water edges
**Options:**
1. Add as PILLAR entities from BOTTOM extending into water
2. Add custom rendering in main.ts water section
3. Create dedicated WaterPost entity

**Recommended approach:** Render support posts in main.ts during water rendering phase
```typescript
// In main.ts, after water fill:
if (levelManager.currentLevel.hasWater) {
  // Find first and last pit tiles
  let firstPit = -1, lastPit = -1;
  for (let i = 0; i < layout.length; i++) {
    if (layout[i] === 0) {
      if (firstPit === -1) firstPit = i;
      lastPit = i;
    }
  }

  // Draw black support posts at pit edges
  if (firstPit !== -1) {
    const postWidth = 4;
    const postHeight = SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y + 20;
    ctx.fillStyle = '#000000';

    // Left post (at start of pit)
    ctx.fillRect(firstPit * SCREEN.TILE_WIDTH, SCREEN.GROUND_Y - 20, postWidth, postHeight);

    // Right post (at end of pit)
    ctx.fillRect((lastPit + 1) * SCREEN.TILE_WIDTH - postWidth, SCREEN.GROUND_Y - 20, postWidth, postHeight);
  }
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Spike rendering | Custom triangle draw | Existing bitmask system | Consistency with HazardSprites |
| Platform movement | Custom physics | MovingPlatform entity | Already handles velocity inheritance |
| Water rendering | Complex graphics | Existing water fill in main.ts | Simple fillRect is C64-accurate |

## Common Pitfalls

### Pitfall 1: Spike Hitbox Mismatch

**What goes wrong:** Changing spike visual dimensions without updating collision bounds
**Why it happens:** HAZARD_CONFIG defines both visual and collision dimensions
**How to avoid:** Update HAZARD_CONFIG once, both rendering and collision use it automatically
**Warning signs:** Visual spike size differs from collision detection area

### Pitfall 2: Fence Display Width Mismatch

**What goes wrong:** Fence PNG doesn't fit at new position
**Why it happens:** FENCE_PNG.displayWidth (19) affects RIGHT_X calculation
**How to avoid:** Calculate RIGHT_X as `288` directly, not as `320 - displayWidth`
**Warning signs:** Fence clips off screen edge or overlaps other elements

### Pitfall 3: Level 3 Entity Type Conflicts

**What goes wrong:** Old PILLAR entities remain when switching to MOVING_PLATFORM
**Why it happens:** Forgetting to remove old entities when changing level type
**How to avoid:** Completely replace entities array, don't just add to it
**Warning signs:** Both pillars and raft appear in the level

### Pitfall 4: Water Post Z-Order

**What goes wrong:** Support posts render behind water instead of on top
**Why it happens:** Rendering order matters - water first, then posts
**How to avoid:** Render posts immediately after water fill, before floor
**Warning signs:** Posts invisible or partially obscured

## Code Examples

### Complete Fence Position Update

```typescript
// src/sprites/FenceSprites.ts
export const FENCE_CONFIG = {
  LEFT_X: 32,          // Inset from left edge (was 0)
  RIGHT_X: 288,        // Inset from right edge (was 301)
  TOP_Y: 140,          // Start above ground line
} as const;
```

### Complete Spike Bitmask (32x16)

```typescript
// src/sprites/HazardSprites.ts
export const SPIKE_SPRITE: string[] = [
  '00000000000000110000000000000000',  // Row 0
  '00000000000001111000000000000000',  // Row 1
  '00000000000011111100000000000000',  // Row 2
  '00000000000111111110000000000000',  // Row 3
  '00000000001111111111000000000000',  // Row 4
  '00000000011111111111100000000000',  // Row 5
  '00000000111111111111110000000000',  // Row 6
  '00000001111111111111111000000000',  // Row 7
  '00000011111111111111111100000000',  // Row 8
  '00000111111111111111111110000000',  // Row 9
  '00001111111111111111111111000000',  // Row 10
  '00011111111111111111111111100000',  // Row 11
  '00111111111111111111111111110000',  // Row 12
  '01111111111111111111111111111000',  // Row 13
  '11111111111111111111111111111100',  // Row 14
  '11111111111111111111111111111111',  // Row 15
];

export const HAZARD_CONFIG = {
  spike: {
    width: 32,
    height: 16
  },
  skull: {
    width: 16,
    height: 16
  },
  pillar: {
    width: PILLAR_WIDTH,
  }
} as const;
```

### Complete Level 2 Update

```typescript
// src/data/levels.ts
{
  id: 2,
  name: 'JUMPING SNOOPY',
  hint: 'Time your jumps',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  entities: [
    { type: 'SPIKE', x: 80 },
    { type: 'SPIKE', x: 160 },
    { type: 'SPIKE', x: 240 }
  ]
}
```

### Water Support Posts Rendering

```typescript
// In main.ts renderGameState() or similar
// After water fill, before floor rendering:
if (levelManager.currentLevel.hasWater) {
  const layout = levelManager.layout;
  let firstPit = -1, lastPit = -1;

  for (let i = 0; i < layout.length; i++) {
    if (layout[i] === 0) {
      if (firstPit === -1) firstPit = i;
      lastPit = i;
    }
  }

  if (firstPit !== -1) {
    ctx.fillStyle = '#000000';  // Black posts
    const postWidth = 4;
    const postHeight = 40;  // Extends above and below water line

    // Left post
    ctx.fillRect(
      firstPit * SCREEN.TILE_WIDTH,
      SCREEN.GROUND_Y - 20,
      postWidth,
      postHeight
    );

    // Right post
    ctx.fillRect(
      (lastPit + 1) * SCREEN.TILE_WIDTH - postWidth,
      SCREEN.GROUND_Y - 20,
      postWidth,
      postHeight
    );
  }
}
```

## Open Questions

### Question 1: Level 3 Content

**What we know:** Screenshot shows water level with raft; current Level 3 has pillars
**What's unclear:** Should Level 3 be changed to water, or is the pillar level correct and Stage 3 screenshot actually represents a different game level?
**Recommendation:** Change Level 3 to match screenshot (water + raft). The name "TAKE CARE SNOOPY" fits a water hazard.

### Question 2: Exact Gap Width for Stage 1

**What we know:** Screenshot shows centered gap roughly 40px wide
**What's unclear:** Exact tile configuration - current is 2 tiles (64px), might need to be narrower
**Recommendation:** Start with current 2-tile gap (columns 4-5), visually verify against screenshot

### Question 3: Water Color Shade

**What we know:** Current water is C64 blue (#0000AA), screenshot appears slightly different
**What's unclear:** Whether screenshot color difference is due to capture/display or actual different shade
**Recommendation:** Keep #0000AA for now (C64-authentic), adjust only if visual comparison shows clear mismatch

## Sources

### Primary (HIGH confidence)
- Screenshot analysis: `Screenshots/stage 1.png`, `Screenshots/stage 2.png`, `Screenshots/stage 3.png`
- Existing codebase: `src/data/levels.ts`, `src/sprites/HazardSprites.ts`, `src/sprites/FenceSprites.ts`
- Constants: `src/constants.ts` (SCREEN dimensions, C64_COLORS)

### Secondary (MEDIUM confidence)
- Prior phase implementations (Phases 8-11 visual parity work)
- Level entity patterns from existing dynamic entities

## Metadata

**Confidence breakdown:**
- Fence positions: HIGH - Screenshot clearly shows inset fences
- Spike positions/dimensions: HIGH - Clear visual comparison available
- Water level changes: MEDIUM - Requires assumption about level ordering
- Support posts: MEDIUM - Visible in screenshot but exact dimensions estimated

**Research date:** 2026-01-28
**Valid until:** 2026-02-28 (stable domain, no external dependencies)
