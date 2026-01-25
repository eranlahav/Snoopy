# Phase 3: Level System + Static Hazards - Research

**Researched:** 2026-01-25
**Domain:** JSON Level Loading, AABB Collision Detection, Static Hazard Entities, Tile-Based Level Design
**Confidence:** HIGH

## Summary

Phase 3 implements the data-driven level system that enables all 20 game levels to be defined in JSON and loaded at runtime. The core challenges are:

1. **JSON Level Structure** - Parsing level definitions with floor layouts (1=solid, 0=pit, 2=spike) and entity spawning
2. **Floor/Pit Collision** - Converting layout arrays to collision regions and detecting pit falls
3. **Static Hazard Collision** - AABB collision detection between Snoopy and hazard sprites (spikes, skulls, pillars)
4. **Level Transitions** - Detecting right-edge completion and loading the next level

The existing codebase provides excellent foundations: dual-canvas rendering, player physics with death animation, and bitmask sprite rendering. This phase extends these patterns to support multiple levels and hazard entities.

Key findings:
1. **Layout array maps to 32px tiles** - The Game Report JSON uses 10-column layout, each cell is 32px wide (320/10=32)
2. **AABB collision is sufficient** - Pixel-perfect collision not needed for this phase; AABB with proper sprite bounds works well
3. **Static hazards share rendering pattern** - Reuse SpriteRenderer approach with new bitmask data for spikes/skulls
4. **Level data can be embedded** - No need for async fetch; TypeScript const arrays work like existing sprite data

**Primary recommendation:** Implement tile-based floor system with collision regions derived from layout array. Create static hazard entities that use AABB collision. Store level data as TypeScript constants to match existing sprite data pattern.

## Standard Stack

This phase uses the existing project stack. No new libraries needed.

### Core (Already in Project)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe level data | Already in project |
| Vite | 6.x | Development server | Already in project |
| Canvas 2D | Browser | Rendering | Already in project via Renderer.ts |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | - | All level loading and collision can be done with vanilla TypeScript |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| TypeScript const data | JSON files with fetch() | Adds async complexity; embedded data is simpler |
| Manual AABB | Box2D/Matter.js | Overkill for simple rectangle collision |
| Tile-based floor | Per-pixel floor | More complex; tile system matches original's 32px grid |

**Installation:**
```bash
# No new packages needed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── data/
│   └── levels.ts            # Level definitions (NEW)
├── entities/
│   ├── Player.ts            # (existing)
│   └── StaticHazard.ts      # Spike, skull, pillar entities (NEW)
├── systems/
│   ├── LevelManager.ts      # Level loading and progression (NEW)
│   └── CollisionSystem.ts   # AABB collision detection (NEW)
├── sprites/
│   ├── SnoopySprites.ts     # (existing)
│   ├── SpriteRenderer.ts    # (existing)
│   └── HazardSprites.ts     # Hazard bitmask data (NEW)
├── types.ts                 # Add level types (EXTEND)
└── main.ts                  # Integrate level system (MODIFY)
```

### Pattern 1: Tile-Based Floor with Collision Regions

**What:** Convert layout array to collision regions where 0=pit, 1=solid, 2=hazard
**When to use:** Any tile-based platformer with simple terrain
**Example:**
```typescript
// Source: Game Report.md JSON structure
interface FloorTile {
  x: number;        // Tile x position (0-9)
  startX: number;   // Pixel x start
  endX: number;     // Pixel x end
  type: 0 | 1 | 2;  // 0=pit, 1=solid, 2=spike
}

const TILE_WIDTH = 32;  // 320px / 10 columns = 32px per tile

function parseFloorLayout(layout: number[]): FloorTile[] {
  return layout.map((type, index) => ({
    x: index,
    startX: index * TILE_WIDTH,
    endX: (index + 1) * TILE_WIDTH,
    type: type as 0 | 1 | 2
  }));
}

function getTileAtX(tiles: FloorTile[], x: number): FloorTile | null {
  const tileIndex = Math.floor(x / TILE_WIDTH);
  return tiles[tileIndex] || null;
}
```

### Pattern 2: AABB Collision Detection

**What:** Axis-Aligned Bounding Box collision using rectangle overlap test
**When to use:** Collision between rectangular sprites (sufficient for this game)
**Example:**
```typescript
// Source: MDN 2D Collision Detection
interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

function checkAABB(a: BoundingBox, b: BoundingBox): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// Usage in collision system
function checkHazardCollisions(
  player: BoundingBox,
  hazards: BoundingBox[]
): boolean {
  return hazards.some(hazard => checkAABB(player, hazard));
}
```

### Pattern 3: Entity Factory from Level Data

**What:** Level data defines entity types; factory creates appropriate instances
**When to use:** When levels have varying entity configurations
**Example:**
```typescript
// Source: Architecture research, Game Report.md entity definitions
interface EntityDefinition {
  type: string;
  x: number;
  y?: number;
  width?: number;
  height?: number;
  // Type-specific properties...
}

interface Level {
  id: number;
  name: string;
  hint: string;
  layout: number[];
  entities: EntityDefinition[];
}

class StaticHazard {
  x: number;
  y: number;
  width: number;
  height: number;
  sprite: ImageData;

  constructor(def: EntityDefinition, spriteCache: Map<string, ImageData>) {
    this.x = def.x;
    this.y = def.y ?? SCREEN.GROUND_Y - 16;  // Default on floor
    this.width = def.width ?? 16;
    this.height = def.height ?? 16;
    this.sprite = spriteCache.get(def.type) ?? null;
  }

  getBounds(): BoundingBox {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
}
```

### Pattern 4: Level Manager with State

**What:** Single manager tracks current level, handles loading and transitions
**When to use:** Any game with multiple levels and progression
**Example:**
```typescript
// Source: Architecture research
class LevelManager {
  private currentLevelIndex: number = 0;
  private levels: Level[];
  private floorTiles: FloorTile[] = [];
  private hazards: StaticHazard[] = [];

  constructor(levelData: Level[]) {
    this.levels = levelData;
  }

  loadLevel(index: number): void {
    const level = this.levels[index];
    this.currentLevelIndex = index;
    this.floorTiles = parseFloorLayout(level.layout);
    this.hazards = level.entities
      .filter(e => e.type !== 'MOVING_SPIKE')  // Phase 6
      .map(e => new StaticHazard(e, spriteCache));
  }

  nextLevel(): void {
    const nextIndex = (this.currentLevelIndex + 1) % this.levels.length;
    this.loadLevel(nextIndex);
  }

  get currentLevel(): Level {
    return this.levels[this.currentLevelIndex];
  }
}
```

### Anti-Patterns to Avoid

- **Async level loading for embedded data:** No need for fetch() when data is TypeScript constants. Introduces unnecessary complexity.
- **Pixel-perfect collision for rectangles:** AABB is sufficient and much faster. Save pixel-perfect for special cases.
- **Hardcoded level layouts:** Defeats the purpose of data-driven design. All level specifics should be in level data.
- **Mixing collision logic with rendering:** Keep collision detection separate from drawing code.
- **Global mutable level state:** Encapsulate in LevelManager to track progression cleanly.

## Don't Hand-Roll

Problems that have established solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Rectangle overlap | Custom math | AABB formula | One-liner, proven, fast |
| Tile lookup | Search through array | Index calculation | O(1) vs O(n) |
| Sprite caching | Create per-frame | Pre-cached ImageData | Existing pattern works |
| Level progression | Global variables | LevelManager class | Clean state, easy to extend |

**Key insight:** The tile system is fundamentally a grid index problem. Given player X position, the tile index is `Math.floor(x / TILE_WIDTH)`. No searching required.

## Common Pitfalls

### Pitfall 1: Off-by-One in Tile Boundaries
**What goes wrong:** Player "falls through" floor at exact tile boundaries
**Why it happens:** Using `<=` vs `<` incorrectly in bounds checks
**How to avoid:** Use consistent conventions: tile owns [startX, endX) - inclusive start, exclusive end
**Warning signs:** Death triggers at unexpected positions, works in middle of tiles but not edges

### Pitfall 2: Wrong Coordinate System for Hazards
**What goes wrong:** Hazards appear at wrong positions or collision triggers incorrectly
**Why it happens:** Confusing screen coordinates (0,0 at top-left) with tile indices
**How to avoid:** Always convert level data coordinates to pixel positions explicitly
**Warning signs:** Hazards bunch up on left side, or appear offset from visual position

### Pitfall 3: Checking Collision with Wrong Bounds
**What goes wrong:** Player dies when visually not touching hazard, or walks through hazard
**Why it happens:** Using sprite position instead of bounding box, or wrong width/height
**How to avoid:** Define explicit `getBounds()` method on entities, use consistently
**Warning signs:** "Unfair" deaths, or hazards you can walk through

### Pitfall 4: Not Handling Level Array Length Variations
**What goes wrong:** Game crashes or behaves strangely on levels with different layouts
**Why it happens:** Assuming all levels have exactly 10 tiles
**How to avoid:** Use `layout.length` not hardcoded 10; validate level data on load
**Warning signs:** Array index out of bounds errors, undefined tiles

### Pitfall 5: Floor Collision Ignoring Player Width
**What goes wrong:** Player stands on air at pit edges, or falls through solid floor
**Why it happens:** Only checking player's center X position for floor type
**How to avoid:** Check floor type at both player's left edge and right edge
**Warning signs:** Player hovers over pits, or clips into floor at edges

### Pitfall 6: Missing Death Trigger for Pits
**What goes wrong:** Player falls forever or freezes when falling into pit
**Why it happens:** Only checking DEATH_ZONE_Y, not distinguishing pit fall from hazard death
**How to avoid:** Pit fall uses same death trigger as hazards; death zone catches all falls
**Warning signs:** Player falls below screen without dying, or death animation skipped

## Code Examples

Verified patterns from project documentation:

### Level Data Structure (from Game Report.md)
```typescript
// Source: Game Report.md "Level Database" section
export interface Level {
  id: number;
  name: string;
  hint: string;
  layout: number[];    // 0=pit, 1=solid, 2=spike hazard
  entities: EntityDef[];
}

export interface EntityDef {
  type: 'SPIKE' | 'SKULL' | 'PILLAR' | 'MOVING_SPIKE';  // MOVING_SPIKE = Phase 6
  x: number;
  y?: number;
  width?: number;
  height?: number;
  from?: 'TOP' | 'BOTTOM';  // For pillars
}

// Level 1-5 data
export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'LOOK OUT SNOOPY',
    hint: 'Jump over the gap.',
    layout: [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
    entities: []
  },
  {
    id: 2,
    name: 'JUMPING SNOOPY',
    hint: 'Time your jumps.',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'SPIKE', x: 64 },
      { type: 'SPIKE', x: 128 },
      { type: 'SPIKE', x: 192 }
    ]
  },
  {
    id: 3,
    name: 'TAKE CARE SNOOPY',
    hint: 'Vertical bars block the way.',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'PILLAR', x: 100, height: 80, from: 'TOP' },
      { type: 'PILLAR', x: 200, height: 80, from: 'BOTTOM' }
    ]
  },
  {
    id: 4,
    name: 'GOOD LUCK SNOOPY',
    hint: 'Moving triangle.',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      // MOVING_SPIKE handled in Phase 6
      // For Phase 3, treat as static at start position
      { type: 'SPIKE', x: 100 }
    ]
  },
  {
    id: 5,
    name: 'BEWARE SNOOPY',
    hint: 'Watch the skulls.',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'SKULL', x: 80 },
      { type: 'SKULL', x: 140 },
      { type: 'SKULL', x: 200 },
      { type: 'SKULL', x: 260 }
    ]
  }
];
```

### Hazard Sprite Bitmasks
```typescript
// Source: Assets.md and Game Report.md
// SPIKE_HAZARD - 16x8 triangle (same as Assets.md)
export const SPIKE_SPRITE: string[] = [
  '0000000100000000',
  '0000001110000000',
  '0000011111000000',
  '0000111111100000',
  '0001111111110000',
  '0011111111111000',
  '0111111111111100',
  '1111111111111110'
];

// SKULL_HAZARD - 16x16 simple skull shape
export const SKULL_SPRITE: string[] = [
  '0000111111110000',
  '0001111111111000',
  '0011111111111100',
  '0111111111111110',
  '0111111111111110',
  '0111100110011110',
  '0111100110011110',
  '0111111111111110',
  '0111111111111110',
  '0011110000111100',
  '0001111111111000',
  '0000111111110000',
  '0000011111100000',
  '0000001111000000',
  '0000000110000000',
  '0000000000000000'
];

// PILLAR_HAZARD - 16xN vertical bar (rendered dynamically based on height)
// Solid black rectangle, no bitmask needed - fillRect
```

### AABB Collision System
```typescript
// Source: MDN 2D Collision Detection
interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function checkCollision(a: Bounds, b: Bounds): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function checkHazardCollisions(
  playerBounds: Bounds,
  hazards: StaticHazard[]
): StaticHazard | null {
  for (const hazard of hazards) {
    if (checkCollision(playerBounds, hazard.getBounds())) {
      return hazard;  // Return first collision
    }
  }
  return null;
}
```

### Floor Collision with Tiles
```typescript
// Source: Derived from Game Report.md layout system
const TILE_WIDTH = 32;  // 320px / 10 tiles

export function getFloorTypeAtX(
  layout: number[],
  x: number
): number {
  const tileIndex = Math.floor(x / TILE_WIDTH);
  if (tileIndex < 0 || tileIndex >= layout.length) {
    return 0;  // Treat out-of-bounds as pit
  }
  return layout[tileIndex];
}

export function isOverPit(
  layout: number[],
  playerX: number,
  playerWidth: number
): boolean {
  // Check both edges of player
  const leftTile = getFloorTypeAtX(layout, playerX);
  const rightTile = getFloorTypeAtX(layout, playerX + playerWidth - 1);

  // Player falls if EITHER foot is over a pit
  return leftTile === 0 || rightTile === 0;
}
```

### Level Manager Integration
```typescript
// Source: Architecture research patterns
class LevelManager {
  private levels: Level[];
  private currentIndex: number = 0;
  private floorLayout: number[] = [];
  private hazards: StaticHazard[] = [];

  loadLevel(index: number): void {
    const level = this.levels[index];
    this.currentIndex = index;
    this.floorLayout = level.layout;

    // Create hazard entities
    this.hazards = [];
    for (const entityDef of level.entities) {
      if (entityDef.type === 'MOVING_SPIKE') {
        // Skip moving hazards - Phase 6
        continue;
      }
      this.hazards.push(new StaticHazard(entityDef));
    }
  }

  checkFloorCollision(playerX: number, playerWidth: number, playerBottom: number): {
    onGround: boolean;
    overPit: boolean;
  } {
    // Only check when at or below ground level
    if (playerBottom < SCREEN.GROUND_Y) {
      return { onGround: false, overPit: false };
    }

    const overPit = isOverPit(this.floorLayout, playerX, playerWidth);
    return {
      onGround: !overPit,
      overPit: overPit
    };
  }

  checkHazardCollision(playerBounds: Bounds): boolean {
    return checkHazardCollisions(playerBounds, this.hazards) !== null;
  }
}
```

### Level Completion Check
```typescript
// Source: Game Report.md - "Check Victory (Reached Right Edge)"
function checkLevelCompletion(playerX: number, playerWidth: number): boolean {
  return playerX + playerWidth >= SCREEN.GAME_WIDTH;
}

// In update loop:
if (checkLevelCompletion(player.x, player.width)) {
  levelManager.nextLevel();
  player.reset(STARTING_X, SCREEN.GROUND_Y - 16);
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| JSON.parse from fetch | TypeScript const imports | Modern bundlers | No async loading needed |
| Pixel-perfect first | AABB, then pixel-perfect | Standard practice | Better performance |
| Hardcoded levels | Data-driven design | Industry standard | Easy to add/modify levels |

**Deprecated/outdated:**
- N/A - These are established patterns that haven't changed significantly

## Open Questions

Things that couldn't be fully resolved:

1. **Pillar rendering approach**
   - What we know: Pillars are vertical bars, either from top or bottom
   - What's unclear: Whether to use bitmask or simple fillRect for solid black
   - Recommendation: Use fillRect for efficiency; pillars are solid rectangles

2. **Level 4 moving spike in Phase 3**
   - What we know: Level 4 has MOVING_SPIKE which is Phase 6 scope
   - What's unclear: How to handle Level 4 in Phase 3 testing
   - Recommendation: Place static spike at start position; note as limitation

3. **Spike hitbox vs visual triangle**
   - What we know: Spike is triangular but AABB is rectangular
   - What's unclear: Whether original used pixel-perfect for spikes
   - Recommendation: Use AABB but make hitbox smaller than visual (forgiving)

4. **Floor rendering**
   - What we know: Original has green floor tiles
   - What's unclear: Whether to render floor as tiles or single rectangle
   - Recommendation: Single green rectangle at GROUND_Y is sufficient for Phase 3

## Sources

### Primary (HIGH confidence)
- `/Users/i306072/Documents/GitHub/Snnopy/Game Report.md` - Level JSON structure, entity definitions, physics pseudo-code
- `/Users/i306072/Documents/GitHub/Snnopy/Assets.md` - Sprite bitmask data including spike hazard
- `/Users/i306072/Documents/GitHub/Snnopy/.planning/research/ARCHITECTURE.md` - Entity factory pattern, collision system design
- `/Users/i306072/Documents/GitHub/Snnopy/.planning/REQUIREMENTS.md` - Phase 3 requirements (LVL-01 through LVL-06, ENT-07, COL-01, COL-03, COL-04)

### Secondary (MEDIUM confidence)
- Existing Phase 1-2 code - Established patterns for rendering, physics, sprites
- MDN 2D Collision Detection - AABB formula (well-documented standard)

### Tertiary (LOW confidence)
- N/A - All claims verified with project documentation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Uses existing project infrastructure
- Level data structure: HIGH - Directly from Game Report.md JSON
- Collision patterns: HIGH - AABB is well-established, documented in MDN
- Floor tile system: HIGH - Derived from Game Report layout array
- Hazard sprites: MEDIUM - Spike from Assets.md, skull estimated from description

**Research date:** 2026-01-25
**Valid until:** Indefinite (project-specific documentation, not external libraries)

---

## Quick Implementation Reference

For the planner, key implementation points:

### Level Loading (LVL-01)
- TypeScript const array for level data (no async fetch)
- LevelManager class to track current level and handle transitions
- Parse layout array to floor collision data

### Floor/Pit System (COL-02, COL-03)
```typescript
TILE_WIDTH = 32  // 320 / 10 tiles
// Check floor type: Math.floor(playerX / TILE_WIDTH)
// 0 = pit (player falls through)
// 1 = solid (player walks on)
// 2 = spike hazard (also solid floor)
```

### Static Hazards (ENT-07, COL-01, COL-04)
- StaticHazard class with position, bounds, sprite
- AABB collision: simple rectangle overlap test
- Collision triggers player.die() (existing death sequence)

### Level Completion (GS-02 partial)
- Player reaches right edge (x + width >= 320)
- Load next level, reset player position

### Levels 1-5 Content
| Level | Name | Layout Feature | Hazards |
|-------|------|----------------|---------|
| 1 | LOOK OUT SNOOPY | Single pit (columns 4-5) | None |
| 2 | JUMPING SNOOPY | Solid floor | 3 triangular spikes |
| 3 | TAKE CARE SNOOPY | Solid floor | 2 pillars (top/bottom) |
| 4 | GOOD LUCK SNOOPY | Solid floor | 1 spike (static for Phase 3) |
| 5 | BEWARE SNOOPY | Solid floor | 4 skull hazards |

### Integration with Existing Code
- Extend types.ts with Level and EntityDef interfaces
- Add hazard sprites to sprites/ directory
- Modify main.ts update loop for level collision checks
- Modify render() to draw floor and hazards
