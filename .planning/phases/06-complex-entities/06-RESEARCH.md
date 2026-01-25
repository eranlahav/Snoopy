# Phase 6: Complex Entities - Research

**Researched:** 2026-01-25
**Domain:** Dynamic Entity Systems, State Machines, Moving Platform Physics, Timed Hazards
**Confidence:** HIGH

## Summary

Phase 6 introduces the dynamic entity system - the largest single phase in the project, requiring 6 new entity types and 7 new levels. The existing Phase 3 foundation provides solid patterns to extend: `StaticHazard` class with `getBounds()`, AABB collision via `checkAABB()`, and the `LevelManager` for level data.

Key technical challenges:
1. **Entity Update Loop** - Multiple entities need `update(dt)` calls each frame, tracked per-level
2. **Moving Platform Physics** - Snoopy must inherit platform velocity when standing on one
3. **Elevator State Machine** - IDLE -> RISING -> HOLD -> FALLING -> IDLE transitions
4. **Laser Timing** - Timed on/off cycles with visual + collision sync
5. **Entity Factory Extension** - Level data must support new entity types with their specific properties

The existing codebase patterns are highly compatible. The `StaticHazard` pattern extends naturally to `DynamicEntity` base class with `update(dt)` method. The `lockedVelocityX` pattern in `Player.ts` shows how to handle committed movement - similar logic applies when inheriting platform velocity.

**Primary recommendation:** Create `DynamicEntity` base class with `update(dt)` and `getBounds()`. Each entity type (MovingSpike, Elevator, Laser, MovingPlatform, FallingObject, MovingGate) extends this. LevelManager tracks active entities and calls `updateEntities(dt)` in game loop.

## Standard Stack

This phase uses the existing project stack. No new libraries needed.

### Core (Already in Project)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe entity definitions | Already in project |
| Canvas 2D | Browser | Rendering | Already in project via Renderer.ts |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | - | All entity logic is vanilla TypeScript |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom state machine | XState library | Overkill for simple entity states; hand-rolled is clearer |
| Manual collision | Physics library | AABB is sufficient; would add unnecessary complexity |

**Installation:**
```bash
# No new packages needed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── entities/
│   ├── StaticHazard.ts      # (existing) - static spikes, skulls, pillars
│   ├── DynamicEntity.ts     # (NEW) - base class for moving entities
│   ├── MovingSpike.ts       # (NEW) - ping-pong horizontal movement
│   ├── Elevator.ts          # (NEW) - touch-triggered state machine
│   ├── LaserBeam.ts         # (NEW) - timed on/off hazard
│   ├── MovingPlatform.ts    # (NEW) - horizontal/vertical with velocity inheritance
│   ├── FallingObject.ts     # (NEW) - spawns and falls with pattern
│   └── MovingGate.ts        # (NEW) - slides to open/close path
├── data/
│   └── levels.ts            # (EXTEND) - add levels 6-12 with new entity types
├── types.ts                 # (EXTEND) - add new EntityType variants
└── systems/
    └── LevelManager.ts      # (EXTEND) - track and update dynamic entities
```

### Pattern 1: DynamicEntity Base Class

**What:** Abstract base class that all moving entities inherit from
**When to use:** Any entity that needs per-frame updates
**Example:**
```typescript
// Source: Derived from existing StaticHazard pattern
export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export abstract class DynamicEntity {
  x: number;
  y: number;
  width: number;
  height: number;

  constructor(x: number, y: number, width: number, height: number) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  // Called each frame with delta time
  abstract update(dt: number): void;

  // For collision detection
  getBounds(): Bounds {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }

  // For rendering (optional override)
  abstract render(ctx: CanvasRenderingContext2D): void;

  // Whether collision with this entity kills player
  abstract isLethal(): boolean;

  // Reset entity to initial state (for level reload)
  abstract reset(): void;
}
```

### Pattern 2: Ping-Pong Movement (MovingSpike)

**What:** Entity that moves back and forth between two points
**When to use:** Level 4 moving spike, Level 6 logs
**Example:**
```typescript
// Source: Game Report.md "The Moving Spike (Level 4)"
class MovingSpike extends DynamicEntity {
  private startX: number;
  private endX: number;
  private speed: number;
  private direction: 1 | -1 = 1;  // 1 = right, -1 = left

  constructor(def: EntityDef) {
    super(def.x, SCREEN.GROUND_Y - 8, 16, 8);  // Spike dimensions
    this.startX = def.startX ?? def.x;
    this.endX = def.endX ?? def.x + 120;  // Default range
    this.speed = def.speed ?? 2;
  }

  update(dt: number): void {
    // Move in current direction
    this.x += this.speed * this.direction;

    // Reverse at boundaries
    if (this.x >= this.endX) {
      this.x = this.endX;
      this.direction = -1;
    } else if (this.x <= this.startX) {
      this.x = this.startX;
      this.direction = 1;
    }
  }

  isLethal(): boolean {
    return true;  // Kills on contact
  }
}
```

### Pattern 3: State Machine (Elevator)

**What:** Entity with discrete states and transitions
**When to use:** Level 7 elevator with IDLE -> RISING -> HOLD -> FALLING -> IDLE cycle
**Example:**
```typescript
// Source: Game Report.md "The Elevator (Level 7)"
type ElevatorState = 'IDLE' | 'RISING' | 'HOLD' | 'FALLING';

class Elevator extends DynamicEntity {
  private state: ElevatorState = 'IDLE';
  private yStart: number;
  private yEnd: number;
  private speed: number;
  private holdTimer: number = 0;
  private readonly HOLD_DURATION = 3000;  // 3 seconds at top

  constructor(def: EntityDef) {
    super(def.x, def.yStart ?? SCREEN.GROUND_Y - 10, 40, 10);
    this.yStart = def.yStart ?? SCREEN.GROUND_Y - 10;
    this.yEnd = def.yEnd ?? SCREEN.TOP_BAR_HEIGHT + 20;
    this.speed = def.speed ?? 1.5;
  }

  // Called when Snoopy stands on elevator
  trigger(): void {
    if (this.state === 'IDLE') {
      this.state = 'RISING';
    }
  }

  update(dt: number): void {
    switch (this.state) {
      case 'IDLE':
        // Wait for trigger
        break;

      case 'RISING':
        this.y -= this.speed;
        if (this.y <= this.yEnd) {
          this.y = this.yEnd;
          this.state = 'HOLD';
          this.holdTimer = 0;
        }
        break;

      case 'HOLD':
        this.holdTimer += dt;
        if (this.holdTimer >= this.HOLD_DURATION) {
          this.state = 'FALLING';
        }
        break;

      case 'FALLING':
        this.y += this.speed;
        if (this.y >= this.yStart) {
          this.y = this.yStart;
          this.state = 'IDLE';
        }
        break;
    }
  }

  // Return current Y velocity for platform inheritance
  getVelocityY(): number {
    switch (this.state) {
      case 'RISING': return -this.speed;
      case 'FALLING': return this.speed;
      default: return 0;
    }
  }

  isLethal(): boolean {
    return false;  // Platform, not hazard
  }
}
```

### Pattern 4: Timed Toggle (Laser)

**What:** Entity that cycles between active/inactive states on a timer
**When to use:** Level 9-10 laser beams
**Example:**
```typescript
// Source: Game Report.md "The Laser Beam (Level 9)"
class LaserBeam extends DynamicEntity {
  private timer: number = 0;
  private interval: number;      // Total cycle time
  private activeDuration: number; // Time beam is ON
  private isActive: boolean = false;

  constructor(def: EntityDef) {
    super(def.x, SCREEN.TOP_BAR_HEIGHT, 4, SCREEN.GROUND_Y - SCREEN.TOP_BAR_HEIGHT);
    this.interval = def.interval ?? 2000;  // 2s cycle
    this.activeDuration = def.activeDuration ?? 1000;  // 1s on
  }

  update(dt: number): void {
    this.timer += dt;

    // Calculate position in cycle
    const cyclePosition = this.timer % this.interval;

    // Active during last portion of cycle
    this.isActive = cyclePosition >= (this.interval - this.activeDuration);
  }

  isLethal(): boolean {
    return this.isActive;  // Only lethal when beam is on
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;  // Don't render when off

    // Render vertical laser beam
    ctx.fillStyle = '#FF0000';  // Red beam
    ctx.fillRect(Math.floor(this.x), this.y, this.width, this.height);
  }

  // Visual indicator - flash before activating
  isWarning(): boolean {
    const cyclePosition = this.timer % this.interval;
    const warningStart = this.interval - this.activeDuration - 500;
    return cyclePosition >= warningStart && cyclePosition < (this.interval - this.activeDuration);
  }
}
```

### Pattern 5: Platform Velocity Inheritance

**What:** Snoopy inherits velocity from platform when standing on it
**When to use:** Any moving platform (elevator, horizontal platforms)
**Example:**
```typescript
// Source: Game Report.md "Crucial Physics Note"
// In Player.update() or collision handling:

function handlePlatformStanding(player: Player, platforms: DynamicEntity[]): void {
  if (!player.isGrounded) return;

  const playerBounds = player.getBounds();

  for (const platform of platforms) {
    if (platform instanceof MovingPlatform || platform instanceof Elevator) {
      // Check if player is standing on top of platform
      const platBounds = platform.getBounds();

      // Player feet at platform top?
      const feetOnPlatform =
        player.bottom >= platBounds.y &&
        player.bottom <= platBounds.y + 5 &&  // Small tolerance
        playerBounds.x + playerBounds.width > platBounds.x &&
        playerBounds.x < platBounds.x + platBounds.width;

      if (feetOnPlatform) {
        // Inherit platform velocity
        player.x += platform.getVelocityX?.() ?? 0;
        player.y += platform.getVelocityY?.() ?? 0;

        // Trigger elevator if applicable
        if (platform instanceof Elevator) {
          platform.trigger();
        }
      }
    }
  }
}
```

### Pattern 6: Entity Factory Extension

**What:** Extend level loading to create appropriate entity instances
**When to use:** When loading level with mixed entity types
**Example:**
```typescript
// Source: Extended from existing createHazardsFromLevel()
function createEntitiesFromLevel(entities: EntityDef[]): {
  static: StaticHazard[];
  dynamic: DynamicEntity[];
} {
  const staticHazards: StaticHazard[] = [];
  const dynamicEntities: DynamicEntity[] = [];

  for (const def of entities) {
    switch (def.type) {
      // Static hazards (Phase 3)
      case 'SPIKE':
      case 'SKULL':
      case 'PILLAR':
        staticHazards.push(new StaticHazard(def));
        break;

      // Dynamic entities (Phase 6)
      case 'MOVING_SPIKE':
        dynamicEntities.push(new MovingSpike(def));
        break;
      case 'ELEVATOR':
        dynamicEntities.push(new Elevator(def));
        break;
      case 'LASER_BEAM':
        dynamicEntities.push(new LaserBeam(def));
        break;
      case 'MOVING_PLATFORM':
        dynamicEntities.push(new MovingPlatform(def));
        break;
      case 'FALLING_OBJECT':
        dynamicEntities.push(new FallingObject(def));
        break;
      case 'MOVING_GATE':
        dynamicEntities.push(new MovingGate(def));
        break;
    }
  }

  return { static: staticHazards, dynamic: dynamicEntities };
}
```

### Anti-Patterns to Avoid

- **Collision in render():** Keep collision detection separate from rendering. Check collision in update loop, render in render loop.
- **Frame-rate dependent movement:** Always use `dt` (delta time) for movement calculations, not raw position increments.
- **Hardcoded platform positions:** Use level data for all entity positions; don't hardcode screen coordinates.
- **State machine string comparison:** Use TypeScript enum or union types for states, not string comparisons.
- **Platform collision every frame:** Only check platform standing when player is grounded, not during jumps.
- **Forgetting to reset entities on death:** When player dies, all dynamic entities must reset to initial state.

## Don't Hand-Roll

Problems that have established patterns:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Ping-pong movement | Complex trig | Simple direction flip | Linear movement is simpler, more authentic |
| State transitions | If/else chains | Switch statement with enum | Clearer, TypeScript enforces exhaustiveness |
| Timer cycles | Manual counting | Modulo arithmetic | `timer % interval` handles wrap-around automatically |
| Platform inheritance | Physics engine | Direct velocity addition | C64 didn't have physics engines; simple addition works |
| Entity types | instanceof checks | type discriminator field | TypeScript discriminated unions are cleaner |

**Key insight:** The original C64 game used extremely simple implementations. Modern over-engineering (physics engines, complex state management) would actually make the recreation harder and less authentic.

## Common Pitfalls

### Pitfall 1: Platform Collision Detection Order
**What goes wrong:** Player falls through platform or gets pushed through ceiling
**Why it happens:** Checking platform collision before or after player physics incorrectly
**How to avoid:**
1. Update player physics first
2. Check platform collisions (snap to platform top if standing)
3. Inherit platform velocity AFTER collision resolution
**Warning signs:** Player clips into platforms, or jitters on moving platforms

### Pitfall 2: Elevator Trigger Zone
**What goes wrong:** Elevator triggers when player walks near it, not on it
**Why it happens:** Using AABB overlap instead of "standing on top" check
**How to avoid:** Check that player.bottom is at platform.top (within tolerance), not just overlapping
**Warning signs:** Elevator rises when player jumps nearby

### Pitfall 3: Laser Visual/Collision Desync
**What goes wrong:** Player dies when laser appears off, or walks through visible laser
**Why it happens:** Render and collision use different `isActive` state
**How to avoid:** Single source of truth: `isLethal()` returns same value used for rendering
**Warning signs:** "Unfair" deaths, or lasers you can walk through

### Pitfall 4: Platform Velocity Applied Twice
**What goes wrong:** Player moves twice as fast as platform
**Why it happens:** Applying platform velocity in both update() and collision handling
**How to avoid:** Apply velocity inheritance ONLY in one place (platform collision handler)
**Warning signs:** Player slides off platforms at edges

### Pitfall 5: State Machine Reset
**What goes wrong:** Elevator stuck in RISING state after player death
**Why it happens:** Forgot to call `reset()` on dynamic entities when reloading level
**How to avoid:** LevelManager.reloadCurrentLevel() must reset all entity state
**Warning signs:** Entities behave differently on retry

### Pitfall 6: Delta Time Units
**What goes wrong:** Entities move at wrong speeds
**Why it happens:** Mixing milliseconds and seconds for dt
**How to avoid:** Standardize on milliseconds (existing codebase uses ms). Speed values calibrated for ms dt.
**Warning signs:** Everything too slow or too fast

### Pitfall 7: Entity Update Missing
**What goes wrong:** Entities freeze in place
**Why it happens:** Forgot to add entity.update(dt) call to game loop
**How to avoid:** Checklist: update loop calls LevelManager.updateEntities(dt), which iterates all dynamic entities
**Warning signs:** First moving entity doesn't move

## Code Examples

Verified patterns from existing codebase and Game Report.md:

### Extended EntityDef Type
```typescript
// Source: Extend existing types.ts
export type StaticHazardType = 'SPIKE' | 'SKULL' | 'PILLAR';
export type DynamicEntityType =
  | 'MOVING_SPIKE'
  | 'ELEVATOR'
  | 'LASER_BEAM'
  | 'MOVING_PLATFORM'
  | 'FALLING_OBJECT'
  | 'MOVING_GATE';
export type EntityType = StaticHazardType | DynamicEntityType;

export interface EntityDef {
  type: EntityType;
  x: number;
  y?: number;
  width?: number;
  height?: number;
  from?: 'TOP' | 'BOTTOM';  // Pillars
  // Dynamic entity properties
  startX?: number;          // MovingSpike range start
  endX?: number;            // MovingSpike range end
  speed?: number;           // Movement speed
  yStart?: number;          // Elevator start Y
  yEnd?: number;            // Elevator end Y
  interval?: number;        // Laser cycle time (ms)
  activeDuration?: number;  // Laser on time (ms)
  direction?: 'horizontal' | 'vertical';  // Platform movement axis
}
```

### Level Data Structure (Levels 6-12)
```typescript
// Source: Game Report.md level descriptions
export const LEVELS_6_12: Level[] = [
  {
    id: 6,
    name: "IT'S POSSIBLE SNOOPY",
    hint: 'Jump over the logs',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      // Frogger-style moving logs (moving left to right)
      { type: 'MOVING_PLATFORM', x: 50, y: 100, width: 48, height: 10, startX: 0, endX: 280, speed: 3, direction: 'horizontal' },
      { type: 'MOVING_PLATFORM', x: 200, y: 130, width: 48, height: 10, startX: 0, endX: 280, speed: 2, direction: 'horizontal' }
    ]
  },
  {
    id: 7,
    name: 'UP YOU GO SNOOPY',
    hint: 'Wait for the lift',
    layout: [1, 1, 0, 0, 0, 3, 3, 1, 1, 1],  // Pit + wall
    entities: [
      { type: 'ELEVATOR', x: 90, yStart: 150, yEnd: 60, speed: 1.5 }
    ]
  },
  {
    id: 8,
    name: 'YOU CAN DO IT',
    hint: 'Ride the platforms',
    layout: [1, 1, 0, 0, 0, 0, 0, 0, 1, 1],  // Large pit
    entities: [
      { type: 'MOVING_PLATFORM', x: 64, y: 120, startX: 64, endX: 200, speed: 2 },
      { type: 'MOVING_PLATFORM', x: 150, y: 140, startX: 100, endX: 230, speed: 1.5 }
    ]
  },
  {
    id: 9,
    name: 'LASERS',
    hint: 'Wait for the flash',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'LASER_BEAM', x: 100, interval: 3000, activeDuration: 1000 },
      { type: 'LASER_BEAM', x: 200, interval: 3000, activeDuration: 1000 }
    ]
  },
  {
    id: 10,
    name: 'MORE LASERS',
    hint: 'Faster timing',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'LASER_BEAM', x: 80, interval: 2000, activeDuration: 800 },
      { type: 'LASER_BEAM', x: 150, interval: 1500, activeDuration: 600 },
      { type: 'LASER_BEAM', x: 220, interval: 2000, activeDuration: 800 }
    ]
  },
  {
    id: 11,
    name: "IT'S EASY",
    hint: 'Wait for the gate',
    layout: [1, 1, 1, 3, 3, 3, 1, 1, 1, 1],  // Wall section
    entities: [
      { type: 'MOVING_GATE', x: 96, y: 80, width: 16, height: 80, startY: 80, endY: 30, speed: 1 }
    ]
  },
  {
    id: 12,
    name: 'GOOD DOG SNOOPY',
    hint: 'Watch the sky',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'FALLING_OBJECT', x: 80, spawnInterval: 2000, fallSpeed: 4 },
      { type: 'FALLING_OBJECT', x: 160, spawnInterval: 1500, fallSpeed: 5 },
      { type: 'FALLING_OBJECT', x: 240, spawnInterval: 2500, fallSpeed: 4 }
    ]
  }
];
```

### LevelManager Entity Integration
```typescript
// Source: Extend existing LevelManager.ts
class LevelManager {
  private dynamicEntities: DynamicEntity[] = [];

  loadLevel(index: number): void {
    // ... existing level loading ...

    // Create dynamic entities
    const { dynamic } = createEntitiesFromLevel(this.currentLevel.entities);
    this.dynamicEntities = dynamic;
  }

  updateEntities(dt: number): void {
    for (const entity of this.dynamicEntities) {
      entity.update(dt);
    }
  }

  getDynamicEntities(): DynamicEntity[] {
    return this.dynamicEntities;
  }

  reloadCurrentLevel(): void {
    // Reset all dynamic entities to initial state
    for (const entity of this.dynamicEntities) {
      entity.reset();
    }
  }
}
```

### Main Loop Integration
```typescript
// Source: Extend existing main.ts update()
function update(dt: number): void {
  // ... existing code ...

  // Update dynamic entities
  levelManager.updateEntities(dt);

  // Platform collision (before hazard collision)
  const platforms = levelManager.getDynamicEntities().filter(
    e => e instanceof MovingPlatform || e instanceof Elevator
  );
  handlePlatformStanding(player, platforms);

  // Dynamic hazard collision
  const hazards = levelManager.getDynamicEntities().filter(e => e.isLethal());
  for (const hazard of hazards) {
    if (checkAABB(playerBounds, hazard.getBounds())) {
      triggerDeath();
      return;
    }
  }
}

function render(): void {
  // ... existing code ...

  // Render dynamic entities
  for (const entity of levelManager.getDynamicEntities()) {
    entity.render(ctx);
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Hardcoded entity behavior | Data-driven entity definitions | Modern game dev | Easier level design, single source of truth |
| Global state for entities | Entity instances with local state | OOP standard | Cleaner code, easier testing |
| Frame-based timing | Delta time based | Standard practice | Consistent behavior across frame rates |

**Deprecated/outdated:**
- N/A - These are established patterns that haven't changed significantly

## Open Questions

Things that couldn't be fully resolved:

1. **Falling Object Pattern**
   - What we know: Objects fall at fixed X coordinates, respawn at top
   - What's unclear: Exact spawn interval and pattern (random vs fixed timing)
   - Recommendation: Use fixed interval per entity with slight offset for variety

2. **Moving Gate Direction**
   - What we know: Gates slide to open/close paths
   - What's unclear: Whether gates move up-down or left-right
   - Recommendation: Support both via `direction` property, default to vertical

3. **Level 6 "Logs" Collision**
   - What we know: Logs move like Frogger traffic
   - What's unclear: Whether player can stand on logs or must jump over
   - Recommendation: Treat as hazards (can't stand on), requiring timed jumps

4. **Elevator Trigger Timing**
   - What we know: Elevator triggers on touch
   - What's unclear: Does it trigger instantly or after brief stand?
   - Recommendation: Instant trigger when player feet touch platform top

## Sources

### Primary (HIGH confidence)
- `/Users/i306072/Documents/GitHub/Snoopy/Game Report.md` - Entity specifications (Moving Spike, Elevator, Laser logic)
- `/Users/i306072/Documents/GitHub/Snoopy/src/entities/StaticHazard.ts` - Existing hazard pattern
- `/Users/i306072/Documents/GitHub/Snoopy/src/entities/Player.ts` - Existing player physics (lockedVelocityX pattern)
- `/Users/i306072/Documents/GitHub/Snoopy/src/systems/CollisionSystem.ts` - Existing AABB collision
- `/Users/i306072/Documents/GitHub/Snoopy/src/systems/LevelManager.ts` - Existing level management

### Secondary (MEDIUM confidence)
- Game Report.md pseudo-code for entity behaviors (provides logic, not exact implementation)
- Phase 3 Research patterns for extending the architecture

### Tertiary (LOW confidence)
- Level 6-12 specific entity configurations (need tuning during implementation)

## Metadata

**Confidence breakdown:**
- Entity base class pattern: HIGH - Direct extension of existing StaticHazard
- State machine implementation: HIGH - Well-established pattern
- Platform velocity inheritance: HIGH - Game Report.md explicitly describes
- Laser timing logic: HIGH - Game Report.md provides exact intervals
- Level data structure: MEDIUM - Some entity properties need calibration
- Falling object behavior: LOW - Need experimentation for feel

**Research date:** 2026-01-25
**Valid until:** Indefinite (project-specific, not dependent on external libraries)

---

## Quick Implementation Reference

For the planner, key implementation points:

### Entity Types to Implement (ENT-01 through ENT-06)
| Type | Behavior | Key Properties |
|------|----------|----------------|
| MOVING_SPIKE | Ping-pong horizontal | startX, endX, speed |
| ELEVATOR | Touch-triggered state machine | yStart, yEnd, speed |
| LASER_BEAM | Timed on/off | interval, activeDuration |
| MOVING_PLATFORM | Linear movement, velocity inheritance | startX/Y, endX/Y, direction, speed |
| FALLING_OBJECT | Spawn at top, fall, respawn | x, spawnInterval, fallSpeed |
| MOVING_GATE | Slides to open path | startY, endY, speed |

### Platform Collision (COL-05)
```typescript
// Player standing check - not just AABB overlap
const standingOnPlatform =
  player.bottom >= platform.y &&
  player.bottom <= platform.y + STANDING_TOLERANCE &&
  playerRight > platform.x &&
  player.x < platformRight;

// Velocity inheritance
if (standingOnPlatform) {
  player.x += platform.velocityX;
  player.y += platform.velocityY;
}
```

### Level Requirements Summary
| Level | Name | Primary Mechanic |
|-------|------|------------------|
| 6 | IT'S POSSIBLE SNOOPY | Moving platforms (logs) |
| 7 | UP YOU GO SNOOPY | Elevator state machine |
| 8 | YOU CAN DO IT | Multiple moving platforms |
| 9 | LASERS | Timed laser hazards |
| 10 | MORE LASERS | Faster laser timing |
| 11 | IT'S EASY | Moving gate |
| 12 | GOOD DOG SNOOPY | Falling objects |

### Integration Points
1. `types.ts`: Add DynamicEntityType variants to EntityType
2. `data/levels.ts`: Add LEVELS 6-12 with entity definitions
3. `LevelManager.ts`: Track dynamicEntities[], add updateEntities(dt)
4. `main.ts`: Call levelManager.updateEntities(dt) in update loop
5. `main.ts`: Handle platform collision separately from hazard collision
6. `main.ts`: Render dynamic entities in render loop
