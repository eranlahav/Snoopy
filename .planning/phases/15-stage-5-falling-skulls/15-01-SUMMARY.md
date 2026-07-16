---
phase: 15
plan: 01
subsystem: gameplay
tags: [falling-skull, spawner, entity, collision, level-5]
depends:
  requires: [14]
  provides: [FallingSkullSpawner, FALLING_SKULL-type, multi-skull-collision]
  affects: [16]
tech-stack:
  added: []
  patterns: [object-pool, multi-object-collision]
key-files:
  created:
    - src/entities/FallingSkullSpawner.ts
  modified:
    - src/types.ts
    - src/systems/LevelManager.ts
    - src/data/levels.ts
    - src/main.ts
decisions:
  - id: skull-spawn-interval
    choice: 1000ms
    reason: Matches C64 ~60 frame spawn rate at 60fps
  - id: skull-fall-speed
    choice: 2 pixels per frame
    reason: Per-frame movement for authentic C64 feel
  - id: skull-pool-size
    choice: 8 skulls
    reason: Allows 4+ simultaneous visible skulls with buffer
  - id: spawn-x-range
    choice: 40-264 pixels
    reason: Avoids fence edges while covering playable area
metrics:
  duration: ~3 min
  completed: 2026-01-28
---

# Phase 15 Plan 01: Stage 5 Falling Skulls Summary

**One-liner:** Continuous falling skull spawner with object pool pattern, random X positions, and multi-skull collision detection.

## What Was Built

Implemented the falling skull hazard system for Level 5 ("BEWARE SNOOPY") matching C64 original behavior. Skulls now spawn continuously from top of screen at random horizontal positions and fall downward, creating dodge-and-weave gameplay.

### Key Components

1. **FallingSkullSpawner Entity** (127 lines)
   - Object pool of 8 pre-allocated skull objects (avoids GC)
   - Random X spawn positions within playable area [40, 264]
   - Per-frame fall speed (2 pixels) for C64 authenticity
   - dt-based spawn timer with 1000ms interval
   - `getActiveSkullBounds()` returns array for multi-object collision

2. **Type System Updates**
   - Added `FALLING_SKULL` to `DynamicEntityType` union
   - Added `maxSkulls` optional property to `EntityDef`

3. **Level 5 Configuration**
   - Replaced 4 static SKULL entities with single FALLING_SKULL spawner
   - Updated hint from "Watch the skulls" to "Falling skulls!"

4. **Collision Integration**
   - New loop in main.ts iterates `getActiveSkullBounds()`
   - Checks player collision against each active falling skull

## Commits

| Hash | Description |
|------|-------------|
| 2bd790d | Add FALLING_SKULL type and maxSkulls property |
| cda19a7 | Create FallingSkullSpawner entity class |
| fe40091 | Register FallingSkullSpawner in LevelManager factory |
| 8d607c7 | Update Level 5 with FALLING_SKULL spawner |
| 19f406c | Add multi-skull collision detection |

## Decisions Made

| Decision | Choice | Why |
|----------|--------|-----|
| Spawn interval | 1000ms | Matches C64 ~60 frame rate |
| Fall speed | 2 px/frame | Per-frame for C64 feel (not dt-based) |
| Pool size | 8 skulls | Covers visible skulls + buffer |
| X spawn range | [40, 264] | Avoids fences at edges |
| Collision approach | Multi-bounds iteration | getBounds() returns single box; spawner manages multiple |

## Deviations from Plan

None - plan executed exactly as written.

## Technical Notes

### Object Pool Pattern
The spawner pre-allocates 8 skull objects and reuses them:
```typescript
private skulls: FallingSkull[] = []; // Pool
for (let i = 0; i < maxSkulls; i++) {
  this.skulls.push({ x: 0, y: 0, active: false });
}
```
This avoids garbage collection during gameplay.

### Per-Frame vs dt-Based Movement
Fall speed uses per-frame increment (not `dt * speed`) for authentic C64 feel:
```typescript
skull.y += this.fallSpeed; // Per frame, not dt-based
```
Spawn interval uses dt accumulator for correct timing:
```typescript
this.spawnTimer += dt;
if (this.spawnTimer >= this.spawnInterval) { ... }
```

### Multi-Object Collision
Standard dynamic entity collision uses single `getBounds()`. For spawners with multiple objects, we iterate an array:
```typescript
for (const skullBounds of entity.getActiveSkullBounds()) {
  if (checkAABB(playerBounds, skullBounds)) {
    triggerDeath();
  }
}
```

## Verification

- [x] TypeScript compiles without errors
- [x] `npm run build` completes successfully
- [x] FallingSkullSpawner.ts is 127 lines (exceeds 80 minimum)
- [x] Level 5 loads with spawner (no static floor skulls)
- [x] Skulls spawn at random X positions
- [x] Skulls fall at constant rate
- [x] Contact with skull triggers death

## Next Phase Readiness

Phase 16 (Stage 6 Lava Platforms) can proceed. No blockers.
