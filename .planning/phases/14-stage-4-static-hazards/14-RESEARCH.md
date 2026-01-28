# Phase 14: Stage 4 Static Hazards - Research

**Researched:** 2026-01-28
**Domain:** Static hazard entities, ceiling-mounted obstacles, level data correction
**Confidence:** HIGH

## Summary

This phase corrects Stage 4 (Level 4) to match the original C64 game based on screenshot analysis. The current implementation has a moving spike (`MOVING_SPIKE`), but the original screenshot shows **four static blue vertical bars hanging from the ceiling** and a **small triangular floor spike** near the right fence.

Key findings from `Screenshots/stage 4.png` analysis:
1. **Four blue bars** hang statically from the top of the screen (no movement/falling behavior)
2. Bars are positioned at approximately x=80, x=120, x=200, x=240 (evenly distributed)
3. Bar dimensions appear to be approximately **8px wide x 40px tall** (narrow vertical rectangles)
4. A **small black triangular spike** sits on the floor near the right fence (~x=280)
5. The blue bars use the C64 blue color (`#0000AA`, same as `C64_COLORS.LASER`)

**Primary recommendation:** Create a new `HANGING_BAR` static hazard type that renders blue rectangles from the ceiling, update Level 4 entity data to use these instead of `MOVING_SPIKE`, and add a floor spike near the right fence.

## Screenshot Analysis

### Stage 4 Reference (Screenshots/stage 4.png)

Visual audit of the original C64 screenshot reveals:

| Element | Screenshot Position | Current Implementation | Required Change |
|---------|---------------------|----------------------|-----------------|
| Hazard type | 4 static blue bars from ceiling | 1 `MOVING_SPIKE` that moves horizontally | Replace with 4 `HANGING_BAR` entities |
| Bar 1 | x ≈ 80 | N/A | Add `HANGING_BAR` at x=80 |
| Bar 2 | x ≈ 120 | N/A | Add `HANGING_BAR` at x=120 |
| Bar 3 | x ≈ 200 | N/A | Add `HANGING_BAR` at x=200 |
| Bar 4 | x ≈ 240 | N/A | Add `HANGING_BAR` at x=240 |
| Bar dimensions | ~8px wide, ~40px tall | N/A | 8x40 dimensions |
| Bar color | Blue (#0000AA) | N/A | Use `C64_COLORS.LASER` |
| Floor spike | x ≈ 280 (near right fence) | Not present | Add `SPIKE` at x=280 |
| Floor | Solid across screen | Correct `[1,1,1,1,1,1,1,1,1,1]` | No change needed |

**Bar positioning observation:** The bars are NOT evenly spaced but grouped:
- Left group: x=80 and x=120 (40px apart)
- Right group: x=200 and x=240 (40px apart)
- Gap between groups: ~80px

**Floor spike observation:** The small black triangular spike appears near the right fence (inset at x=288), so spike at x=280 provides a challenge just before the end.

## Current Implementation Analysis

### src/data/levels.ts - Level 4 Definition

```typescript
// Level 4: Current
{
  id: 4,
  name: 'GOOD LUCK SNOOPY',
  hint: 'Moving triangle',    // WRONG - should mention bars
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor (correct)
  entities: [
    { type: 'MOVING_SPIKE', x: 80, startX: 60, endX: 240, speed: 1.5 }  // WRONG
  ]
}
```

**Required changes:**
- Remove `MOVING_SPIKE` entity
- Add 4 `HANGING_BAR` entities (new type)
- Add 1 `SPIKE` entity at x=280
- Update hint text to reflect new obstacle

### src/types.ts - Entity Types

Current hazard types:
```typescript
export type HazardType = 'SPIKE' | 'SKULL' | 'PILLAR';
export type DynamicEntityType = 'MOVING_SPIKE' | 'ELEVATOR' | 'LASER_BEAM' | ...;
```

The `HANGING_BAR` could be implemented as either:
1. **New HazardType** (static hazard) - Recommended since bars don't move
2. **New DynamicEntityType** - Not needed since bars are static

### src/entities/StaticHazard.ts - Static Hazard Pattern

Current implementation supports three static types (`SPIKE`, `SKULL`, `PILLAR`). The `PILLAR` type already handles ceiling-mounted hazards via `from: 'TOP'` configuration:

```typescript
case 'PILLAR':
  this.width = def.width ?? HAZARD_CONFIG.pillar.width;
  this.height = def.height ?? 80;

  if (def.from === 'TOP') {
    this.y = SCREEN.TOP_BAR_HEIGHT;  // Hangs from top bar
  } else {
    this.y = SCREEN.GROUND_Y - this.height;  // Rises from floor
  }
  break;
```

**Key insight:** Pillars already support `from: 'TOP'` which handles ceiling attachment. However, pillars render as **black** (`#000000`), while the bars need to be **blue** (`#0000AA`).

## Architecture Options

### Option A: Add HANGING_BAR as New HazardType (Recommended)

**What:** Add `HANGING_BAR` to `HazardType`, add rendering logic to `StaticHazard` and `SpriteRenderer`
**Pros:** Clean separation, follows existing patterns, type-safe
**Cons:** Requires changes to multiple files

Files to modify:
1. `src/types.ts` - Add `'HANGING_BAR'` to `HazardType`
2. `src/entities/StaticHazard.ts` - Add case for `HANGING_BAR`
3. `src/sprites/HazardSprites.ts` - Add `HAZARD_CONFIG.hangingBar`
4. `src/sprites/SpriteRenderer.ts` - Add `renderHangingBar()` function
5. `src/data/levels.ts` - Update Level 4 entities

### Option B: Use PILLAR with Blue Color Parameter

**What:** Extend `PILLAR` entity with optional color parameter
**Pros:** Minimal changes, reuses existing code
**Cons:** Conceptually different from pillars, mixes concerns

### Option C: Hardcode in Level 4 Only

**What:** Special-case Level 4 rendering with custom bar draw code
**Pros:** Fast to implement
**Cons:** Not reusable, violates DRY, harder to maintain

**Recommendation: Option A** - Creating a proper `HANGING_BAR` type follows the established patterns and allows future reuse if other levels need similar obstacles.

## Technical Approach

### Pattern 1: HANGING_BAR Entity Definition

**What:** Define `HANGING_BAR` as a static hazard type
**File:** `src/types.ts`
**Example:**
```typescript
export type HazardType = 'SPIKE' | 'SKULL' | 'PILLAR' | 'HANGING_BAR';
```

### Pattern 2: HANGING_BAR Configuration

**What:** Add dimensions and rendering config for hanging bars
**File:** `src/sprites/HazardSprites.ts`
**Example:**
```typescript
export const HAZARD_CONFIG = {
  spike: { width: 32, height: 16 },
  skull: { width: 16, height: 16 },
  pillar: { width: PILLAR_WIDTH },
  hangingBar: {
    width: 8,    // Narrow blue bars
    height: 40   // Hang down from ceiling
  }
} as const;
```

### Pattern 3: StaticHazard Constructor Update

**What:** Handle `HANGING_BAR` type in StaticHazard constructor
**File:** `src/entities/StaticHazard.ts`
**Example:**
```typescript
case 'HANGING_BAR':
  this.width = HAZARD_CONFIG.hangingBar.width;   // 8px
  this.height = HAZARD_CONFIG.hangingBar.height; // 40px
  // Bars hang from top bar (same as PILLAR from: 'TOP')
  this.y = SCREEN.TOP_BAR_HEIGHT;
  break;
```

Also update the static types list:
```typescript
const staticTypes: HazardType[] = ['SPIKE', 'SKULL', 'PILLAR', 'HANGING_BAR'];
```

### Pattern 4: Hanging Bar Rendering

**What:** Render blue rectangles for hanging bars
**File:** `src/sprites/SpriteRenderer.ts`
**Example:**
```typescript
export function renderHangingBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.fillStyle = C64_COLORS.LASER;  // #0000AA (blue)
  ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
}
```

And update StaticHazard.render():
```typescript
case 'HANGING_BAR':
  renderHangingBar(ctx, this.x, this.y, this.width, this.height);
  break;
```

### Pattern 5: Level 4 Data Update

**What:** Replace `MOVING_SPIKE` with `HANGING_BAR` entities and add floor spike
**File:** `src/data/levels.ts`
**Example:**
```typescript
{
  id: 4,
  name: 'GOOD LUCK SNOOPY',
  hint: 'Watch the bars',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
  entities: [
    { type: 'HANGING_BAR', x: 80 },
    { type: 'HANGING_BAR', x: 120 },
    { type: 'HANGING_BAR', x: 200 },
    { type: 'HANGING_BAR', x: 240 },
    { type: 'SPIKE', x: 280 }  // Small spike near right fence
  ]
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Ceiling attachment position | Custom Y calculation | `SCREEN.TOP_BAR_HEIGHT` constant | Already established in PILLAR code |
| Blue color | Hardcoded hex value | `C64_COLORS.LASER` constant | Consistent palette usage |
| Collision detection | Custom collision code | Existing `checkAABB` with `getBounds()` | StaticHazard already integrates with CollisionSystem |
| Entity factory filtering | New factory code | Update existing `staticTypes` array | Follows established pattern |

## Common Pitfalls

### Pitfall 1: Forgetting to Update staticTypes Array

**What goes wrong:** New `HANGING_BAR` type not recognized in `createHazardsFromLevel()`
**Why it happens:** The factory function filters entities by type - if `HANGING_BAR` not in list, it gets filtered out
**How to avoid:** Update both arrays in `StaticHazard.ts`:
  - Constructor check: `const staticTypes: HazardType[] = ['SPIKE', 'SKULL', 'PILLAR', 'HANGING_BAR'];`
  - Factory function uses same list
**Warning signs:** Level 4 loads but bars don't appear, no console errors

### Pitfall 2: Bar Position Off by Half Width

**What goes wrong:** Bars appear shifted from expected positions
**Why it happens:** EntityDef `x` is the left edge, but visual reference may have used center
**How to avoid:** Verify positions against screenshot, adjust if bars appear offset
**Warning signs:** Bars don't align with screenshot positions

### Pitfall 3: Missing Render Case

**What goes wrong:** Bars have collision but don't render (invisible hazards)
**Why it happens:** Adding constructor case but forgetting render() switch case
**How to avoid:** Add both constructor AND render cases for new hazard type
**Warning signs:** Player dies at unexpected positions on Level 4

### Pitfall 4: Floor Spike Using Wrong Dimensions

**What goes wrong:** Floor spike appears too large or at wrong Y position
**Why it happens:** New spike might use old 16x8 dimensions instead of updated 32x16
**How to avoid:** Spike at x=280 will automatically use `HAZARD_CONFIG.spike` dimensions (32x16)
**Warning signs:** Floor spike looks different from Level 2 spikes

### Pitfall 5: Import Missing for C64_COLORS

**What goes wrong:** `renderHangingBar` can't access `C64_COLORS.LASER`
**Why it happens:** Forgetting to import constants in SpriteRenderer
**How to avoid:** Verify `C64_COLORS` is imported at top of `SpriteRenderer.ts` (it already is)
**Warning signs:** Compilation error about undefined `C64_COLORS`

## Code Examples

### Complete Types Update

```typescript
// src/types.ts
export type HazardType = 'SPIKE' | 'SKULL' | 'PILLAR' | 'HANGING_BAR';
```

### Complete HazardSprites Update

```typescript
// src/sprites/HazardSprites.ts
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
  },
  hangingBar: {
    width: 8,
    height: 40
  }
} as const;
```

### Complete StaticHazard Constructor Case

```typescript
// src/entities/StaticHazard.ts - in constructor switch statement
case 'HANGING_BAR':
  this.width = HAZARD_CONFIG.hangingBar.width;   // 8px
  this.height = HAZARD_CONFIG.hangingBar.height; // 40px
  // Bars hang from ceiling (same pattern as PILLAR from: 'TOP')
  this.y = SCREEN.TOP_BAR_HEIGHT;
  break;
```

### Complete StaticHazard Render Case

```typescript
// src/entities/StaticHazard.ts - in render() switch statement
case 'HANGING_BAR':
  renderHangingBar(ctx, this.x, this.y, this.width, this.height);
  break;
```

### Complete SpriteRenderer Function

```typescript
// src/sprites/SpriteRenderer.ts
/**
 * Render a hanging bar (static blue rectangle from ceiling)
 * Used in Level 4 for ceiling hazards
 */
export function renderHangingBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.fillStyle = C64_COLORS.LASER;  // #0000AA (C64 blue)
  ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
}
```

### Complete Level 4 Definition

```typescript
// src/data/levels.ts
{
  id: 4,
  name: 'GOOD LUCK SNOOPY',
  hint: 'Watch the bars',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
  entities: [
    { type: 'HANGING_BAR', x: 80 },
    { type: 'HANGING_BAR', x: 120 },
    { type: 'HANGING_BAR', x: 200 },
    { type: 'HANGING_BAR', x: 240 },
    { type: 'SPIKE', x: 280 }
  ]
}
```

## Gap Analysis

| ID | Issue | Current | Required | File |
|----|-------|---------|----------|------|
| STG4-01 | Hazard type | `MOVING_SPIKE` (moving) | `HANGING_BAR` (static) | levels.ts |
| STG4-02 | Bar positions | N/A | x=80, 120, 200, 240 | levels.ts |
| STG4-03 | Bar dimensions | N/A | 8px wide x 40px tall | HazardSprites.ts |
| STG4-04 | Floor spike | Not present | `SPIKE` at x=280 | levels.ts |

## Open Questions

### Question 1: Exact Bar Dimensions

**What we know:** Bars appear narrow (8px) and extend ~40px from ceiling
**What's unclear:** Exact height might be 32px, 40px, or 48px based on pixel counting
**Recommendation:** Start with 40px height, adjust if visual comparison shows mismatch

### Question 2: Bar X Positions

**What we know:** Approximate positions from screenshot (80, 120, 200, 240)
**What's unclear:** Exact pixel-perfect positions (could be off by a few pixels)
**Recommendation:** Use specified positions, verify against screenshot during implementation

### Question 3: Floor Spike Position

**What we know:** Small spike visible near right fence
**What's unclear:** Exact x position (280, 282, or 275?)
**Recommendation:** Use x=280 (matches requirement), puts spike at column ~8.75 leaving space before fence at x=288

## Sources

### Primary (HIGH confidence)
- Screenshot analysis: `Screenshots/stage 4.png` - Clear visual reference of original C64 Stage 4
- Existing codebase: `src/entities/StaticHazard.ts` - Pattern for static hazard implementation
- Existing codebase: `src/sprites/HazardSprites.ts` - Pattern for hazard configuration
- Existing codebase: `src/data/levels.ts` - Current Level 4 definition to replace

### Secondary (MEDIUM confidence)
- PILLAR `from: 'TOP'` pattern for ceiling attachment (verified in StaticHazard.ts)
- `C64_COLORS.LASER` (#0000AA) for blue color (verified in constants.ts)

## Metadata

**Confidence breakdown:**
- Hazard type change: HIGH - Screenshot clearly shows static bars, not moving spike
- Bar positions: MEDIUM - Visual estimation from screenshot, may need fine-tuning
- Bar dimensions: MEDIUM - Estimated 8x40, may need adjustment
- Floor spike: HIGH - Clearly visible in screenshot near right fence

**Research date:** 2026-01-28
**Valid until:** 2026-02-28 (stable domain, no external dependencies)
