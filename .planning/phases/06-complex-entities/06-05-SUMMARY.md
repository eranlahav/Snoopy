---
phase: 06-complex-entities
plan: 05
subsystem: entities
tags: [dynamic-entities, gate, falling-object, collision, blocking]

# Dependency graph
requires:
  - phase: 06-01
    provides: DynamicEntity base class
provides:
  - MovingGate entity for Level 11 (slides vertically, blocks path)
  - FallingObject entity for Level 12 (spawns and falls from sky)
affects: [06-06, level-definitions, collision-handling]

# Tech tracking
tech-stack:
  added: []
  patterns: [blocking-entity-pattern, spawn-timer-pattern]

key-files:
  created:
    - src/entities/MovingGate.ts
    - src/entities/FallingObject.ts
  modified: []

key-decisions:
  - "MovingGate isLethal() returns false - blocks but doesn't kill player"
  - "FallingObject getBounds() returns zero-size when not falling (prevents phantom collisions)"
  - "Removed unused spawnX field - initialX from base class sufficient"

patterns-established:
  - "Blocking entity pattern: isLethal()=false, isBlocking() helper for game logic"
  - "Spawn timer pattern: timer accumulates until spawnInterval, then triggers"

# Metrics
duration: 3min
completed: 2026-01-25
---

# Phase 6 Plan 5: MovingGate and FallingObject Summary

**MovingGate (vertical blocker for Level 11) and FallingObject (falling hazard for Level 12) completing dynamic entity types**

## Performance

- **Duration:** 3 min
- **Started:** 2026-01-25T15:20:00Z
- **Completed:** 2026-01-25T15:23:00Z
- **Tasks:** 2
- **Files created:** 2

## Accomplishments
- MovingGate slides between startY (closed) and endY (open) positions
- MovingGate acts as blocker (isLethal=false) with dark gray iron gate visual
- FallingObject spawns at top, falls at fallSpeed, respawns after spawnInterval
- FallingObject only lethal/visible while falling (getBounds returns zero when waiting)

## Task Commits

Each task was committed atomically:

1. **Task 1+2: MovingGate and FallingObject entities** - `32534a5` (feat)

## Files Created/Modified
- `src/entities/MovingGate.ts` - Sliding vertical gate that blocks but doesn't kill
- `src/entities/FallingObject.ts` - Spawning hazard that falls from sky

## Decisions Made
- MovingGate isLethal() returns false - it blocks player movement but doesn't kill (player must wait for gate to open)
- MovingGate isBlocking() helper returns true when gate is at or near closed position (within 20px of endY)
- FallingObject getBounds() returns zero-size bounds when not falling to prevent phantom collisions with invisible object
- Removed unused spawnX field from FallingObject - initialX from DynamicEntity base class is sufficient for reset

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Removed unused spawnX variable**
- **Found during:** Task 2 (FallingObject entity)
- **Issue:** TypeScript compiler error TS6133 - spawnX declared but never read
- **Fix:** Removed unused field since initialX from base class handles respawn positioning
- **Files modified:** src/entities/FallingObject.ts
- **Verification:** `npm run build` compiles successfully
- **Committed in:** 32534a5 (combined task commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Minor cleanup for TypeScript compilation. No scope creep.

## Issues Encountered
None - plan executed as specified with minor cleanup.

## Next Phase Readiness
- All 6 dynamic entity types now complete:
  - MovingSpike (06-01)
  - Elevator, LaserBeam (06-02)
  - MovingPlatform (06-03)
  - MovingGate, FallingObject (06-05)
- Ready for 06-06: entity factory and dynamic entity integration

---
*Phase: 06-complex-entities*
*Completed: 2026-01-25*
