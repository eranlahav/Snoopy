# Phase 15: Stage 5 Falling Skulls - Research

**Researched:** 2026-01-28
**Domain:** Continuous spawning system, falling hazard entities, skull rendering
**Confidence:** HIGH

## Summary

This phase corrects Stage 5 (Level 5) to implement **continuous falling skulls** matching the original C64 game. The current implementation has 4 static skulls placed on the floor at fixed positions, but screenshot analysis (`Screenshots/stage 5.png`) clearly shows **skulls falling from the top of the screen at different heights**, indicating a continuous spawning system.

Key findings from screenshot and requirements analysis:
1. **Skulls spawn from top of screen** - Not static floor positions
2. **Continuous falling at speed=2** - Constant descent rate (per-frame, C64 style)
3. **Configurable spawn rate (~60 frames)** - Approximately 1 second between spawns at 60fps
4. **Multiple skulls visible at once** - Screenshot shows skulls at different Y heights simultaneously
5. **Uses existing SKULL sprite** - 16x16 black skull with white eye holes (already in `HazardSprites.ts`)

**Primary recommendation:** Create a new `FallingSkull` entity class that extends `DynamicEntity`, implements a continuous spawn system with random X positions, and update Level 5 to use a single `FALLING_SKULL` spawner entity instead of multiple static `SKULL` entities.

## Screenshot Analysis

### Stage 5 Reference (Screenshots/stage 5.png)

Visual audit of the original C64 screenshot reveals:

| Element | Screenshot Observation | Current Implementation | Required Change |
|---------|----------------------|----------------------|-----------------|
| Hazard type | Skulls at different Y heights (falling) | 4 static `SKULL` entities on floor | Replace with `FALLING_SKULL` spawner |
| Skull in mid-air | One skull visible ~y=80 (upper screen) | N/A | Implement falling behavior |
| Multiple skulls | 3-4 skulls visible simultaneously | 4 static at ground level | Continuous spawn system |
| X positions | Various X positions (random) | Fixed x=60, 130, 200, 260 | Random X spawn positions |
| Movement | Falling downward | Static (no movement) | Constant fall speed=2 |

**Key observation:** The screenshot shows one skull clearly in mid-air above Snoopy, proving skulls fall from the top rather than being static floor hazards.

## Current Implementation Analysis

### src/data/levels.ts - Level 5 Definition

```typescript
// Level 5: Current (INCORRECT)
{
  id: 5,
  name: 'BEWARE SNOOPY',
  hint: 'Watch the skulls',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
  entities: [
    { type: 'SKULL', x: 60 },   // Static on floor
    { type: 'SKULL', x: 130 },  // Static on floor
    { type: 'SKULL', x: 200 },  // Static on floor
    { type: 'SKULL', x: 260 }   // Static on floor
  ]
}
```

**Required changes:**
- Remove all static `SKULL` entities
- Add single `FALLING_SKULL` spawner entity
- Update hint text to reflect falling danger

### Existing Pattern: FallingObject Entity

The codebase already has `FallingObject.ts` (Level 12) which provides a similar pattern:

```typescript
// From src/entities/FallingObject.ts
export class FallingObject extends DynamicEntity {
  private spawnInterval: number; // Time between spawns (ms)
  private fallSpeed: number;
  private timer: number = 0;
  private falling: boolean = false;

  update(dt: number): void {
    if (this.falling) {
      this.y += this.fallSpeed;
      if (this.y > SCREEN.GROUND_Y + this.height) {
        this.falling = false;
        this.y = SCREEN.TOP_BAR_HEIGHT - this.height;
        this.timer = 0;
      }
    } else {
      this.timer += dt;
      if (this.timer >= this.spawnInterval) {
        this.falling = true;
      }
    }
  }
}
```

**Key difference:** `FallingObject` spawns at a **fixed X position** and respawns. Stage 5 needs **multiple simultaneous skulls** at **random X positions**.

## Architecture Options

### Option A: Create FallingSkullSpawner Entity (Recommended)

**What:** New `FallingSkullSpawner` class that manages multiple falling skull instances
**Pros:**
- Handles multiple simultaneous skulls
- Random X positions per spawn
- Clean separation from single-instance `FallingObject`
- Matches requirements exactly
**Cons:** New entity type required

**Implementation approach:**
- Single spawner entity manages array of active skulls
- Each skull has `{x, y, active}` state
- Spawner creates new skulls at intervals at random X positions
- Skulls removed when below ground, recycled

### Option B: Multiple FallingObject Entities with Skull Type

**What:** Place multiple `FALLING_OBJECT` entities at different X positions in level data
**Pros:** Reuses existing code
**Cons:**
- Fixed X positions (doesn't match random spawn behavior)
- Would need many entities to cover screen width
- Can't achieve random X spawn effect

### Option C: Modify FallingObject to Support Multi-Spawn

**What:** Add `multiSpawn` option to existing `FallingObject`
**Pros:** Minimal new code
**Cons:**
- Complicates single-responsibility class
- Still wouldn't handle random X well

**Recommendation: Option A** - A dedicated `FallingSkullSpawner` provides the cleanest implementation and matches C64 behavior exactly.

## Technical Approach

### Pattern 1: FallingSkullSpawner Entity

**What:** Spawner that creates falling skulls at random X positions
**File:** `src/entities/FallingSkullSpawner.ts` (NEW)
**Example:**
```typescript
interface FallingSkull {
  x: number;
  y: number;
  active: boolean;
}

export class FallingSkullSpawner extends DynamicEntity {
  private skulls: FallingSkull[] = [];
  private spawnTimer: number = 0;
  private spawnInterval: number;  // ~60 frames = 1000ms at 60fps
  private fallSpeed: number;      // 2 pixels per frame
  private maxSkulls: number;      // Pool size for active skulls

  constructor(def: EntityDef) {
    // Spawner itself has no physical bounds (0x0)
    super(0, 0, 0, 0);

    this.spawnInterval = def.spawnInterval ?? 1000;  // ~60 frames
    this.fallSpeed = def.fallSpeed ?? 2;
    this.maxSkulls = def.maxSkulls ?? 8;

    // Pre-allocate skull pool
    for (let i = 0; i < this.maxSkulls; i++) {
      this.skulls.push({ x: 0, y: 0, active: false });
    }
  }

  update(dt: number): void {
    // Update spawn timer
    this.spawnTimer += dt;

    // Spawn new skull at random X
    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnSkull();
      this.spawnTimer = 0;
    }

    // Update all active skulls
    for (const skull of this.skulls) {
      if (skull.active) {
        skull.y += this.fallSpeed;

        // Deactivate when below ground
        if (skull.y > SCREEN.GROUND_Y) {
          skull.active = false;
        }
      }
    }
  }

  private spawnSkull(): void {
    // Find inactive skull in pool
    const skull = this.skulls.find(s => !s.active);
    if (skull) {
      skull.x = this.getRandomX();
      skull.y = SCREEN.TOP_BAR_HEIGHT - HAZARD_CONFIG.skull.height;
      skull.active = true;
    }
  }

  private getRandomX(): number {
    // Random X within playable area (avoid fence edges)
    const minX = 40;   // After left fence
    const maxX = 270;  // Before right fence (account for skull width)
    return minX + Math.random() * (maxX - minX);
  }
}
```

### Pattern 2: Collision Detection for Multiple Skulls

**What:** Override `getBounds()` won't work for multiple objects. Need custom collision check.
**Approach:** Add `checkSkullCollision(playerBounds)` method or iterate skulls in collision system.

**Example:**
```typescript
// In FallingSkullSpawner
getActiveSkullBounds(): Bounds[] {
  return this.skulls
    .filter(s => s.active)
    .map(s => ({
      x: s.x,
      y: s.y,
      width: HAZARD_CONFIG.skull.width,
      height: HAZARD_CONFIG.skull.height
    }));
}

isLethal(): boolean {
  return true;  // Spawner is always potentially lethal
}
```

**In CollisionSystem or main loop:**
```typescript
// Check falling skull collision
const spawner = entities.find(e => e instanceof FallingSkullSpawner);
if (spawner) {
  for (const bounds of spawner.getActiveSkullBounds()) {
    if (checkAABB(playerBounds, bounds)) {
      triggerDeath();
      return;
    }
  }
}
```

### Pattern 3: Rendering Multiple Skulls

**What:** Render each active skull using existing skull sprite
**Example:**
```typescript
render(ctx: CanvasRenderingContext2D): void {
  const skullSprite = getHazardSprite('SKULL');
  if (!skullSprite) return;

  for (const skull of this.skulls) {
    if (skull.active) {
      renderHazardSprite(
        ctx,
        skullSprite,
        Math.floor(skull.x),
        Math.floor(skull.y),
        HAZARD_CONFIG.skull.width,
        HAZARD_CONFIG.skull.height
      );
    }
  }
}
```

### Pattern 4: Level 5 Data Update

**What:** Replace static skulls with spawner entity
**File:** `src/data/levels.ts`
**Example:**
```typescript
{
  id: 5,
  name: 'BEWARE SNOOPY',
  hint: 'Falling skulls!',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
  entities: [
    {
      type: 'FALLING_SKULL',
      x: 0,  // X not used - spawner creates at random positions
      spawnInterval: 1000,  // ~60 frames at 60fps
      fallSpeed: 2,
      maxSkulls: 8
    }
  ]
}
```

### Pattern 5: Type Definitions Update

**What:** Add `FALLING_SKULL` to `DynamicEntityType`
**File:** `src/types.ts`
**Example:**
```typescript
export type DynamicEntityType =
  | 'MOVING_SPIKE'
  | 'ELEVATOR'
  | 'LASER_BEAM'
  | 'MOVING_PLATFORM'
  | 'FALLING_OBJECT'
  | 'MOVING_GATE'
  | 'INVISIBLE_HAZARD'
  | 'FALLING_SKULL';  // NEW

export interface EntityDef {
  // ... existing properties ...
  maxSkulls?: number;  // For FALLING_SKULL spawner pool size
}
```

### Pattern 6: LevelManager Factory Update

**What:** Handle `FALLING_SKULL` in entity creation
**File:** `src/systems/LevelManager.ts`
**Example:**
```typescript
case 'FALLING_SKULL':
  return new FallingSkullSpawner(def);
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Skull sprite | New bitmask for falling skulls | Existing `SKULL_SPRITE` from `HazardSprites.ts` | Same visual, already cached |
| Skull dimensions | Custom size | `HAZARD_CONFIG.skull` (16x16) | Consistent with static skulls |
| Skull rendering | Custom draw code | `renderHazardSprite()` from `SpriteRenderer.ts` | Already handles ImageData with transparency |
| Random number | Math.floor tricks | `Math.random() * range + offset` | Standard JS random |
| Collision detection | Custom overlap | `checkAABB()` from `CollisionSystem.ts` | Existing pattern |
| Ground level | Hardcoded value | `SCREEN.GROUND_Y` constant | Single source of truth |

**Key insight:** The skull sprite and rendering infrastructure already exists for static skulls. Only the spawning/falling behavior needs to be built.

## Common Pitfalls

### Pitfall 1: Skulls Spawn at Same X Position

**What goes wrong:** All skulls spawn at a fixed or predictable X position
**Why it happens:** Using constant or seeded random without proper randomization
**How to avoid:** Use `Math.random()` for each spawn, constrain to playable X range
**Warning signs:** Skulls fall in a vertical line instead of scattered positions

### Pitfall 2: Object Pool Exhaustion

**What goes wrong:** No new skulls spawn after a while
**Why it happens:** All pool slots active, none recycled
**How to avoid:**
- Ensure skulls deactivate when below ground
- Use sufficient pool size (8 should be plenty)
- Log warning if spawn requested but pool full
**Warning signs:** Skull spawning stops after several seconds

### Pitfall 3: Speed Uses Delta Time Instead of Per-Frame

**What goes wrong:** Skulls fall too slowly or inconsistently
**Why it happens:** Using `dt`-based movement for a fixed-rate C64 feel
**How to avoid:** Requirements specify `speed=2` which is per-frame (like `MovingSpike`). Don't multiply by dt for fall movement.
**Warning signs:** Skulls don't match C64 feel, affected by frame rate

### Pitfall 4: Collision with Inactive Skulls

**What goes wrong:** Player dies at top of screen with no visible skull
**Why it happens:** Checking collision against inactive (hidden) skulls
**How to avoid:** Filter `skulls.filter(s => s.active)` before collision check
**Warning signs:** Seemingly random deaths near spawn area

### Pitfall 5: Forgetting to Add to dynamicTypes Array

**What goes wrong:** `FALLING_SKULL` entities not created on level load
**Why it happens:** LevelManager factory only processes types in `dynamicTypes` array
**How to avoid:** Add `'FALLING_SKULL'` to the `dynamicTypes` array in `LevelManager.createDynamicEntities()`
**Warning signs:** Level 5 loads but no skulls spawn

### Pitfall 6: Reset Not Clearing Active Skulls

**What goes wrong:** After death, skulls remain mid-fall on level restart
**Why it happens:** `reset()` doesn't deactivate all skulls
**How to avoid:** In `reset()`, iterate all skulls and set `active = false`, reset timer to 0
**Warning signs:** Instant death when retrying level 5

### Pitfall 7: Skull X Position Out of Playable Area

**What goes wrong:** Skulls spawn inside fences or off-screen
**Why it happens:** Random X range too wide
**How to avoid:** Constrain X to `[40, 270]` (after left fence at ~32, before right fence minus skull width)
**Warning signs:** Skulls appear clipped by fence or invisible

## Code Examples

### Complete FallingSkullSpawner Class

```typescript
// src/entities/FallingSkullSpawner.ts
import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN } from '../constants';
import { HAZARD_CONFIG } from '../sprites/HazardSprites';
import { getHazardSprite, renderHazardSprite } from '../sprites/SpriteRenderer';
import { Bounds } from '../systems/CollisionSystem';

interface FallingSkull {
  x: number;
  y: number;
  active: boolean;
}

export class FallingSkullSpawner extends DynamicEntity {
  private skulls: FallingSkull[] = [];
  private spawnTimer: number = 0;
  private spawnInterval: number;
  private fallSpeed: number;
  private maxSkulls: number;

  constructor(def: EntityDef) {
    super(0, 0, 0, 0);  // Spawner has no physical bounds

    this.spawnInterval = def.spawnInterval ?? 1000;
    this.fallSpeed = def.fallSpeed ?? 2;
    this.maxSkulls = def.maxSkulls ?? 8;

    // Pre-allocate skull pool
    for (let i = 0; i < this.maxSkulls; i++) {
      this.skulls.push({ x: 0, y: 0, active: false });
    }
  }

  update(_dt: number): void {
    // Note: Using frame-based timing for C64 feel
    // spawnInterval is in ms, converted to approximate frames
    this.spawnTimer += _dt;

    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnSkull();
      this.spawnTimer = 0;
    }

    // Update falling skulls (per-frame speed, not dt-based)
    for (const skull of this.skulls) {
      if (skull.active) {
        skull.y += this.fallSpeed;

        if (skull.y > SCREEN.GROUND_Y) {
          skull.active = false;
        }
      }
    }
  }

  private spawnSkull(): void {
    const skull = this.skulls.find(s => !s.active);
    if (skull) {
      skull.x = this.getRandomX();
      skull.y = SCREEN.TOP_BAR_HEIGHT - HAZARD_CONFIG.skull.height;
      skull.active = true;
    }
  }

  private getRandomX(): number {
    const minX = 40;
    const maxX = 320 - 40 - HAZARD_CONFIG.skull.width;
    return Math.floor(minX + Math.random() * (maxX - minX));
  }

  render(ctx: CanvasRenderingContext2D): void {
    const skullSprite = getHazardSprite('SKULL');
    if (!skullSprite) return;

    for (const skull of this.skulls) {
      if (skull.active) {
        renderHazardSprite(
          ctx,
          skullSprite,
          Math.floor(skull.x),
          Math.floor(skull.y),
          HAZARD_CONFIG.skull.width,
          HAZARD_CONFIG.skull.height
        );
      }
    }
  }

  isLethal(): boolean {
    return this.skulls.some(s => s.active);
  }

  getActiveSkullBounds(): Bounds[] {
    return this.skulls
      .filter(s => s.active)
      .map(s => ({
        x: s.x,
        y: s.y,
        width: HAZARD_CONFIG.skull.width,
        height: HAZARD_CONFIG.skull.height
      }));
  }

  reset(): void {
    for (const skull of this.skulls) {
      skull.active = false;
    }
    this.spawnTimer = 0;
  }
}
```

### Complete Level 5 Definition

```typescript
// src/data/levels.ts - Level 5
{
  id: 5,
  name: 'BEWARE SNOOPY',
  hint: 'Falling skulls!',
  layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  entities: [
    {
      type: 'FALLING_SKULL',
      x: 0,
      spawnInterval: 1000,  // ~60 frames
      fallSpeed: 2,
      maxSkulls: 8
    }
  ]
}
```

### Collision Check Integration

```typescript
// In main.ts or collision handling
function checkFallingSkullCollision(
  player: Player,
  entities: DynamicEntity[]
): boolean {
  const playerBounds = player.getBounds();

  for (const entity of entities) {
    if (entity instanceof FallingSkullSpawner) {
      const skullBounds = entity.getActiveSkullBounds();
      for (const bounds of skullBounds) {
        if (checkAABB(playerBounds, bounds)) {
          return true;  // Hit by skull
        }
      }
    }
  }
  return false;
}
```

## Gap Analysis

| ID | Issue | Current | Required | File(s) |
|----|-------|---------|----------|---------|
| STG5-01 | Spawn location | Static floor positions | Top of screen | FallingSkullSpawner.ts (NEW) |
| STG5-02 | Movement | None (static) | Continuous fall speed=2 | FallingSkullSpawner.ts |
| STG5-03 | Spawn rate | N/A | ~60 frames (1000ms) | FallingSkullSpawner.ts |
| STG5-04 | Collision | Static AABB | Active skull AABB | main.ts or CollisionSystem.ts |

## Open Questions

### Question 1: Exact Spawn Interval

**What we know:** Requirements say "~60 frames" which is approximately 1000ms at 60fps
**What's unclear:** Whether original C64 used frame counting or timer
**Recommendation:** Use 1000ms as default, tune if visual comparison shows mismatch

### Question 2: Maximum Simultaneous Skulls

**What we know:** Screenshot shows ~4 skulls visible at once
**What's unclear:** Maximum possible on screen (pool limit)
**Recommendation:** Use pool of 8 skulls - allows for variation in spawn timing

### Question 3: Random X Distribution

**What we know:** Skulls appear at various X positions
**What's unclear:** Whether original used true random or pseudo-pattern
**Recommendation:** Use uniform random distribution across playable area (40-270)

### Question 4: Skull Speed Units

**What we know:** Requirements say "speed=2"
**What's unclear:** Whether this is per-frame or per-ms
**Recommendation:** Per-frame (like other C64-style entities: MovingSpike uses per-frame speed)

## Sources

### Primary (HIGH confidence)
- Screenshot analysis: `Screenshots/stage 5.png` - Visual proof of falling behavior
- Requirements: `.planning/REQUIREMENTS.md` - STG5-01 through STG5-04
- Existing pattern: `src/entities/FallingObject.ts` - Similar falling entity implementation
- Existing pattern: `src/entities/DynamicEntity.ts` - Base class to extend
- Existing sprite: `src/sprites/HazardSprites.ts` - SKULL_SPRITE and HAZARD_CONFIG

### Secondary (MEDIUM confidence)
- Phase 6 Research: Similar entity patterns for MovingSpike, LaserBeam
- Phase 14 Research: Recent pattern for adding new entity types

## Metadata

**Confidence breakdown:**
- Falling behavior (not static): HIGH - Screenshot clearly shows mid-air skulls
- New entity type needed: HIGH - Existing entities don't support multi-spawn
- Spawn interval (~60 frames): MEDIUM - Requirement states "~60" (approximate)
- Fall speed (2 per frame): MEDIUM - Assuming per-frame like other entities
- Random X spawning: HIGH - Screenshot shows varied positions
- Collision handling: HIGH - Standard AABB with active filter

**Research date:** 2026-01-28
**Valid until:** 2026-02-28 (stable domain, no external dependencies)

---

## Quick Implementation Reference

### Files to Create
1. `src/entities/FallingSkullSpawner.ts` - New spawner entity class

### Files to Modify
1. `src/types.ts` - Add `'FALLING_SKULL'` to `DynamicEntityType`, add `maxSkulls` to `EntityDef`
2. `src/systems/LevelManager.ts` - Add factory case for `FALLING_SKULL`
3. `src/data/levels.ts` - Replace Level 5 entities with spawner
4. `src/main.ts` or collision handling - Add multi-skull collision check

### Key Properties
| Property | Default | Purpose |
|----------|---------|---------|
| spawnInterval | 1000 | Milliseconds between spawns |
| fallSpeed | 2 | Pixels per frame descent |
| maxSkulls | 8 | Object pool size |

### Collision Integration
The spawner's `getActiveSkullBounds()` returns array of bounds - must iterate and check each against player.
