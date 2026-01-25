# Phase 2: Player Physics + Stiff Controls - Research

**Researched:** 2026-01-25
**Domain:** Player physics, state machine, sprite rendering, C64-style platformer mechanics
**Confidence:** HIGH

## Summary

This phase implements Snoopy's movement system with the authentic "stiff" feel of 1980s C64 platformers. The core principle is **commitment** - once the player initiates an action (especially jump), they are locked into the trajectory with no mid-air control.

The research draws heavily from the project's Game Report.md which contains original physics pseudo-code and the Assets.md which provides sprite bitmask data and state machine logic tables. These documents were created from analysis of the original C64 game and represent the authoritative source for this recreation.

Key findings:
1. **Physics model is trivially simple** - No acceleration curves, instant velocity changes
2. **State machine has 5 states** - IDLE, WALK, JUMP, FALL, DEAD with strict transitions
3. **Jump trajectory is fixed** - Horizontal velocity locked at moment of jump
4. **Sprite rendering from bitmask** - 16x16 binary arrays converted to ImageData

**Primary recommendation:** Implement discrete state machine with locked horizontal velocity during jump/fall states. Use Canvas `ImageData` for efficient bitmask-to-pixel sprite rendering.

## Standard Stack

This phase uses the existing project stack (TypeScript, Vite, Canvas 2D). No new libraries needed.

### Core (Already in Project)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type-safe game code | Already in project, type safety for state machine |
| Vite | 6.x | Development server | Already in project |
| Canvas 2D | Browser | Rendering | Already in project via Renderer.ts |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | - | All physics/rendering can be done with vanilla TypeScript |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom state machine | XState library | Overkill for 5 states, adds dependency |
| ImageData sprites | Pre-rendered PNG images | Harder to match authentic generation, less flexible |
| Custom physics | Matter.js / Box2D | Destroys "stiff" feel, too realistic for C64 style |

**Installation:**
```bash
# No new packages needed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── entities/
│   └── Player.ts        # Snoopy entity with state machine, physics, sprite
├── sprites/
│   └── SnoopySprites.ts # Bitmask data and ImageData generation
├── physics/
│   └── PlayerPhysics.ts # Physics constants and calculations (optional, could be in Player)
├── engine/              # (existing)
│   ├── GameLoop.ts
│   ├── Input.ts
│   └── Renderer.ts
├── constants.ts         # Add PHYSICS constants
└── types.ts             # Add PlayerState type
```

### Pattern 1: Finite State Machine with Type Guards

**What:** Explicit state enum with transition validation
**When to use:** Player character with distinct behavioral states
**Example:**
```typescript
// Source: Based on state machine table from Assets.md
enum PlayerState {
  IDLE = 'IDLE',
  WALK = 'WALK',
  JUMP = 'JUMP',
  FALL = 'FALL',
  DEAD = 'DEAD'
}

interface StateTransition {
  from: PlayerState;
  to: PlayerState;
  condition: (player: Player, input: InputState) => boolean;
}

const TRANSITIONS: StateTransition[] = [
  { from: PlayerState.IDLE, to: PlayerState.WALK,
    condition: (_, input) => input.left || input.right },
  { from: PlayerState.IDLE, to: PlayerState.JUMP,
    condition: (p, input) => input.jump && p.isGrounded },
  { from: PlayerState.WALK, to: PlayerState.IDLE,
    condition: (_, input) => !input.left && !input.right },
  { from: PlayerState.WALK, to: PlayerState.JUMP,
    condition: (p, input) => input.jump && p.isGrounded },
  { from: PlayerState.JUMP, to: PlayerState.FALL,
    condition: (p, _) => p.velocityY > 0 },
  { from: PlayerState.FALL, to: PlayerState.IDLE,
    condition: (p, _) => p.isGrounded },
  // DEAD state has no outgoing transitions (handled by reset)
];
```

### Pattern 2: Fixed Trajectory Jump (No Air Control)

**What:** Lock horizontal velocity at jump initiation
**When to use:** Authentic retro platformer feel
**Example:**
```typescript
// Source: Game Report.md physics pseudo-code
class Player {
  private lockedVelocityX: number = 0;

  jump(): void {
    if (!this.isGrounded) return;

    // CRITICAL: Lock horizontal velocity at jump moment
    this.lockedVelocityX = this.velocityX;
    this.velocityY = PHYSICS.JUMP_FORCE;  // -10.0
    this.isGrounded = false;
    this.state = PlayerState.JUMP;
  }

  update(): void {
    // During JUMP/FALL: use locked velocity, ignore input
    if (this.state === PlayerState.JUMP || this.state === PlayerState.FALL) {
      this.x += this.lockedVelocityX;  // Use locked value
      // Input has NO effect on horizontal movement
    } else {
      // On ground: instant velocity from input
      this.x += this.velocityX;
    }

    // Gravity always applies
    this.velocityY += PHYSICS.GRAVITY;  // 0.8
    this.y += this.velocityY;
  }
}
```

### Pattern 3: Bitmask Sprite to ImageData

**What:** Convert binary string arrays to Canvas ImageData
**When to use:** Rendering sprites from embedded data without image files
**Example:**
```typescript
// Source: Assets.md bitmask data
function createSpriteFromBitmask(
  bitmask: string[],
  color: string,
  ctx: CanvasRenderingContext2D
): ImageData {
  const height = bitmask.length;
  const width = bitmask[0].length;
  const imageData = ctx.createImageData(width, height);
  const data = imageData.data;

  // Parse hex color
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      if (bitmask[y][x] === '1') {
        data[idx] = r;      // R
        data[idx + 1] = g;  // G
        data[idx + 2] = b;  // B
        data[idx + 3] = 255; // A (opaque)
      } else {
        data[idx + 3] = 0;   // A (transparent)
      }
    }
  }

  return imageData;
}

// Render to canvas
ctx.putImageData(imageData, x, y);
```

### Anti-Patterns to Avoid

- **Smooth acceleration/deceleration:** The original uses instant velocity changes. Any easing or lerping destroys the C64 feel.
- **Air control:** Never read horizontal input during JUMP or FALL states.
- **Variable jump height:** Jump force is constant. Cannot cut jump short by releasing button.
- **State without validation:** Always check transition validity before changing state.
- **Floating point positions for rendering:** Use `Math.floor()` before drawing to ensure pixel alignment.

## Don't Hand-Roll

Problems that look simple but have existing solutions or patterns:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| State transitions | Ad-hoc if/else chains | Transition table lookup | Easier to debug, modify, and verify correctness |
| Sprite flipping | Manual pixel manipulation | Canvas `scale(-1, 1)` transform | Browser handles efficiently |
| Fixed timestep accumulator | Custom timing logic | GameLoop.ts (already exists) | Phase 1 solved this |
| Keyboard input | Event-driven state | Input.ts polling (already exists) | Phase 1 solved this |

**Key insight:** The physics system is intentionally primitive. The challenge is resisting the urge to make it "better" (smoother, more responsive). The stiffness IS the feature.

## Common Pitfalls

### Pitfall 1: Adding Air Control
**What goes wrong:** Player can change direction mid-jump
**Why it happens:** Natural instinct to make controls responsive
**How to avoid:** Lock velocityX at jump initiation, only read input on ground
**Warning signs:** Players can course-correct jumps to land on platforms

### Pitfall 2: Using Floating Point Positions for Rendering
**What goes wrong:** Sprite appears blurry or has sub-pixel artifacts
**Why it happens:** Canvas anti-aliases at sub-pixel coordinates
**How to avoid:** `Math.floor(x)` and `Math.floor(y)` before all draw calls
**Warning signs:** Sprite edges look fuzzy compared to background

### Pitfall 3: Not Matching Original Constants
**What goes wrong:** Jump feels too floaty or too snappy
**Why it happens:** Arbitrary physics values instead of documented ones
**How to avoid:** Use exact values from Game Report: GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2
**Warning signs:** Jump arc doesn't match original game footage

### Pitfall 4: Death State with Input Processing
**What goes wrong:** Player can move during death animation
**Why it happens:** Forgot to disable input during DEAD state
**How to avoid:** Check state !== DEAD before processing any input
**Warning signs:** Snoopy slides or moves after dying

### Pitfall 5: Inconsistent State Transitions
**What goes wrong:** Player can walk while in air, or gets stuck in states
**Why it happens:** Direct state assignment instead of validated transitions
**How to avoid:** Use transition table, only change state through transition function
**Warning signs:** Player can trigger walk animation mid-jump

## Code Examples

Verified patterns from project documentation:

### Physics Constants (from Game Report.md)
```typescript
// Source: Game Report.md - "ENGINE LOGIC: PSEUDO-CODE SCRIPT"
export const PHYSICS = {
  GRAVITY: 0.8,
  JUMP_FORCE: -10.0,
  WALK_SPEED: 2.0,
} as const;
```

### Sprite Bitmask Data (from Assets.md)
```typescript
// Source: Assets.md - "BITMASK SPRITE DATA"
// Snoopy Idle - 16x16 grid, facing right
export const SNOOPY_IDLE: string[] = [
  "0000000000000000",
  "0000000111110000",
  "0000001111111000",
  "0000011111111100",
  "0000011000111100", // Ear detail (black part as 0)
  "0000011000111100",
  "0000011111111000",
  "0000001111100000", // Neck
  "0000000111000000",
  "0000001111100000", // Body
  "0000011111110000",
  "0000011111110000",
  "0000011111110000",
  "0000001000100000", // Legs
  "0000001000100000",
  "0000011001100000"  // Feet
];

// Spike Hazard - 16x8 grid (for reference, used in Phase 3)
export const SPIKE_HAZARD: string[] = [
  "0000000100000000",
  "0000001110000000",
  "0000010101000000",
  "0000100100100000",
  "0001000100010000",
  "0010000100001000",
  "0111111111111100",
  "0000000000000000"
];
```

### State Machine Logic Table (from Assets.md)
```typescript
// Source: Assets.md - "STATE MACHINE LOGIC TABLE"
// Current State | Input Action | New State | Condition/Rule
// IDLE         | Press Right  | WALK      | Move X + Speed
// IDLE         | Press Jump   | JUMP      | Only if is_grounded == True
// WALK         | Release Key  | IDLE      | Stop immediately (No sliding)
// WALK         | Press Jump   | JUMP      | Retain X-velocity (LOCKED!)
// JUMP         | (None)       | FALL      | When vertical velocity > 0
// FALL         | Hit Ground   | IDLE      | Play "Land" sound, Snap Y to Floor
// FALL         | Hit Hazard   | DEAD      | Trigger Death Animation
// DEAD         | (Any Key)    | RESET     | Wait 2 seconds, then reload Level
```

### Screen Coordinates (from Assets.md and constants.ts)
```typescript
// Source: Assets.md - "SCREEN COORDINATES" + existing constants.ts
export const SCREEN = {
  GAME_WIDTH: 320,
  GAME_HEIGHT: 200,
  GROUND_Y: 160,       // Snoopy walks on this line
  TOP_BAR_HEIGHT: 15,  // Black bar for score/level
  DEATH_ZONE_Y: 180,   // Below this = pit death
  // ... existing scale/display values
} as const;
```

### Ground Collision Check (from Game Report.md)
```typescript
// Source: Game Report.md - "PHYSICS UPDATE LOOP"
function checkGroundCollision(player: Player, level: Level): void {
  if (player.y >= SCREEN.GROUND_Y) {
    // Check if over a pit
    if (isOverPit(player.x, level)) {
      player.isGrounded = false;
      // Let player fall through (will trigger death at DEATH_ZONE_Y)
    } else {
      // On solid ground
      player.y = SCREEN.GROUND_Y;
      player.velocityY = 0;
      player.isGrounded = true;
      // Unlock horizontal velocity for ground movement
    }
  }
}
```

### Death Sequence (from Game Report.md)
```typescript
// Source: Game Report.md - "DEATH SEQUENCE"
function triggerDeath(player: Player): void {
  player.state = PlayerState.DEAD;
  // Music does NOT restart (continues from where it left off)

  // Visual: Flash sprite or flip upside down
  // Wait 2 seconds
  // Reset level position
  // State machine handles transition back to IDLE on reset
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Event-driven input | Polling pattern | Phase 1 | Input already uses polling |
| Direct canvas draw | Offscreen buffer | Phase 1 | Renderer already uses dual-canvas |

**Deprecated/outdated:**
- N/A - This is intentionally implementing 1984 game mechanics

## Open Questions

Things that couldn't be fully resolved:

1. **Walk Animation Frame Timing**
   - What we know: Game Report mentions "2-3 frame shuffle" with "very fast/scuttling appearance"
   - What's unclear: Exact frame duration in milliseconds
   - Recommendation: Start with 100ms per frame (6 frames/second), tune visually to match original

2. **Death Animation Details**
   - What we know: "Freeze, flash, flip upside down" sequence, 2-second wait
   - What's unclear: Number of flashes, flash interval, exact flip timing
   - Recommendation: 3 flashes at 200ms interval, flip at 1 second, reset at 2 seconds

3. **Sprite Black Details (Ear/Nose)**
   - What we know: Assets.md says "ear, nose, spot" are black
   - What's unclear: Bitmask only shows white/transparent, not black pixels
   - Recommendation: Either add second bitmask layer for black pixels, or use single-color white sprite (simpler, still authentic)

4. **Ground Collision Box vs Sprite**
   - What we know: Character is 16x16 pixels, stands on GROUND_Y (160)
   - What's unclear: Is collision at sprite feet or full sprite height?
   - Recommendation: Use bottom of sprite (y + height) for ground collision

## Sources

### Primary (HIGH confidence)
- `/Users/i306072/Documents/GitHub/Snnopy/Game Report.md` - Original game analysis with physics pseudo-code, state machine logic, level data
- `/Users/i306072/Documents/GitHub/Snnopy/Assets.md` - Bitmask sprite data, state machine table, screen coordinates
- `/Users/i306072/Documents/GitHub/Snnopy/.planning/REQUIREMENTS.md` - Phase 2 requirements (PLR-01 through PLR-06, COL-02, RND-05)

### Secondary (MEDIUM confidence)
- Existing Phase 1 code (`GameLoop.ts`, `Input.ts`, `Renderer.ts`, `constants.ts`) - Established patterns

### Tertiary (LOW confidence)
- N/A - All claims verified with project documentation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Uses existing project infrastructure
- Architecture patterns: HIGH - Derived from Game Report pseudo-code and Assets.md state table
- Physics values: HIGH - Exact values specified in Game Report.md
- Sprite bitmask: HIGH - Exact data provided in Assets.md
- Animation timing: MEDIUM - General description available, exact timing needs tuning

**Research date:** 2026-01-25
**Valid until:** Indefinite (project-specific documentation, not external libraries)

---

## Quick Implementation Reference

For the planner, key implementation points:

### Physics (PLR-04)
```typescript
GRAVITY: 0.8       // Applied every physics frame
JUMP_FORCE: -10.0  // Initial upward velocity
WALK_SPEED: 2.0    // Horizontal pixels per frame
```

### State Machine (PLR-01)
5 states: IDLE, WALK, JUMP, FALL, DEAD
Key transition: WALK -> JUMP locks horizontal velocity

### Animation Frames (PLR-02)
- IDLE: 1 frame
- WALK: 2-3 frames, ~100ms each
- JUMP: 1 frame (legs extended)
- DEAD: Flip upside down

### Key Behaviors
1. **No acceleration** - Instant velocity changes
2. **No air control** - Horizontal locked during jump/fall
3. **No variable jump height** - Full arc every time
4. **Instant state response** - No delays or easing

### Floor Collision (COL-02)
- Check `player.y >= GROUND_Y`
- If not over pit: snap to floor, set grounded
- If over pit: continue falling to death zone

### Sprite Rendering (RND-05, PLR-06)
- 16x16 bitmask arrays
- Convert to ImageData with white color (#FFFFFF)
- Use Math.floor() for pixel-perfect positioning
- putImageData() or drawImage() for rendering
