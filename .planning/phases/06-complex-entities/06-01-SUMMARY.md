---
phase: 06-complex-entities
plan: 01
subsystem: entities
tags: [typescript, game-engine, entity-system, oop, abstract-class]

# Dependency graph
requires:
  - phase: 03-level-system
    provides: Bounds interface, StaticHazard pattern, sprite rendering system
provides:
  - DynamicEntity abstract base class for moving entities
  - MovingSpike ping-pong hazard entity
  - Extended EntityDef with all Phase 6 properties
affects: [06-02, 06-03, 06-04, 06-05, 06-06]

# Tech tracking
tech-stack:
  added: []
  patterns: [abstract-class-inheritance, entity-reset-pattern]

key-files:
  created:
    - src/entities/DynamicEntity.ts
    - src/entities/MovingSpike.ts
  modified:
    - src/types.ts
    - src/entities/StaticHazard.ts

key-decisions:
  - "DynamicEntity stores initialX/initialY for reset() functionality"
  - "getBounds() is concrete method (same for all entities)"
  - "MovingSpike speed is per-frame (not dt-based) for C64 feel"
  - "Reuse existing SPIKE sprite - no new art needed"

patterns-established:
  - "DynamicEntity inheritance: all Phase 6 entities extend DynamicEntity"
  - "Entity reset pattern: store initial state in constructor, restore in reset()"

# Metrics
duration: 3min
completed: 2026-01-25
---

# Phase 6 Plan 01: Dynamic Entity Foundation Summary

**DynamicEntity abstract base class with update/render/isLethal/reset interface, MovingSpike ping-pong hazard entity**

## Performance

- **Duration:** 3 min
- **Started:** 2026-01-25T15:05:37Z
- **Completed:** 2026-01-25T15:08:06Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Extended types.ts with DynamicEntityType union covering all 6 Phase 6 entity types
- Created DynamicEntity abstract base class as foundation for all moving entities
- Implemented MovingSpike with ping-pong horizontal movement and lethal collision
- Updated StaticHazard to filter all dynamic entity types

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend types.ts with dynamic entity types** - `d1ec0cf` (feat)
2. **Task 2: Create DynamicEntity abstract base class** - `6afe776` (feat)
3. **Task 3: Create MovingSpike entity** - `9cfe73a` (feat)

## Files Created/Modified

- `src/types.ts` - Added DynamicEntityType union, extended EntityDef with Phase 6 properties
- `src/entities/DynamicEntity.ts` - Abstract base class with update/render/isLethal/reset/getBounds
- `src/entities/MovingSpike.ts` - Ping-pong moving spike that extends DynamicEntity
- `src/entities/StaticHazard.ts` - Updated to filter all dynamic entity types

## Decisions Made

- **DynamicEntity getBounds() concrete:** All entities use same Bounds interface from CollisionSystem
- **Per-frame speed:** MovingSpike uses per-frame movement (not dt-based) for authentic C64 feel
- **Sprite reuse:** MovingSpike uses existing SPIKE sprite from HazardSprites - no new art needed
- **Direction tracking:** Store initialDirection in MovingSpike for proper reset behavior

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Updated StaticHazard to handle extended EntityType**
- **Found during:** Task 1 (types.ts extension)
- **Issue:** StaticHazard.ts was assigning EntityType to HazardType causing type error
- **Fix:** Added type guard for all dynamic entity types, cast to HazardType after validation
- **Files modified:** src/entities/StaticHazard.ts
- **Verification:** `npm run build` succeeds
- **Committed in:** d1ec0cf (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Fix was necessary for TypeScript compilation. No scope creep.

## Issues Encountered

None - all tasks completed as specified.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- DynamicEntity foundation ready for 5 remaining entity types
- MovingSpike ready for integration with EntityManager in Plan 06
- All Phase 6 type definitions in place

---
*Phase: 06-complex-entities*
*Completed: 2026-01-25*
