---
phase: 03-level-system-static-hazards
plan: 03
subsystem: entities
tags: [static-hazards, sprites, collision-bounds, spike, skull, pillar]

# Dependency graph
requires:
  - phase: 03-01
    provides: HazardSprites definitions (SPIKE_SPRITE, SKULL_SPRITE, HAZARD_CONFIG)
  - phase: 03-02
    provides: CollisionSystem Bounds interface
provides:
  - StaticHazard entity class with position, bounds, and render capability
  - initHazardCache() for hazard sprite caching
  - getHazardSprite() for hazard sprite retrieval
  - renderPillar() for black rectangle pillars
  - createHazardsFromLevel() factory function
affects: [phase-4-pit-death, phase-5-hazard-collision, phase-6-moving-hazards]

# Tech tracking
tech-stack:
  added: []
  patterns: [entity-class-pattern, bounds-interface, sprite-caching]

key-files:
  created: []
  modified:
    - src/sprites/SpriteRenderer.ts
    - src/entities/StaticHazard.ts

key-decisions:
  - "createSpriteFromBitmask extended with variable width/height parameters"
  - "Hazard sprites cached with type name keys (SPIKE, SKULL)"
  - "Pillars rendered via fillRect, no bitmap sprite needed"
  - "StaticHazard constructor calculates y position based on hazard type"

patterns-established:
  - "Entity getBounds() returning Bounds interface for AABB collision"
  - "Factory function pattern for creating entities from level data"
  - "Type filtering (MOVING_SPIKE excluded for static hazards)"

# Metrics
duration: 3min
completed: 2026-01-25
---

# Phase 3 Plan 3: StaticHazard Entity Summary

**StaticHazard entity with position, bounds, and render capability plus hazard sprite caching in SpriteRenderer**

## Performance

- **Duration:** 3 min
- **Started:** 2026-01-25T07:58:09Z
- **Completed:** 2026-01-25T08:01:25Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- SpriteRenderer extended to cache spike (16x8) and skull (16x16) hazard sprites
- createSpriteFromBitmask now supports variable dimensions via width/height parameters
- StaticHazard entity class with position, bounds, and render methods
- Factory function createHazardsFromLevel filters MOVING_SPIKE for Phase 6

## Task Commits

Each task was committed atomically:

1. **Task 1: Extend SpriteRenderer for hazard sprites** - `c293853` (feat)
2. **Task 2: Create StaticHazard entity class** - `a3a0d91` (previously completed in 03-02 as blocking fix)

## Files Created/Modified
- `src/sprites/SpriteRenderer.ts` - Added initHazardCache(), getHazardSprite(), renderPillar(), and variable dimension support for createSpriteFromBitmask
- `src/entities/StaticHazard.ts` - StaticHazard class with constructor, getBounds(), render() and createHazardsFromLevel factory

## Decisions Made
- createSpriteFromBitmask takes optional width/height parameters with defaults for backward compatibility
- Hazard sprites cached under type name keys ('SPIKE', 'SKULL') for simple lookup
- Pillars use fillRect rendering (black #000000) rather than bitmap sprites
- StaticHazard constructor computes y position based on type (spikes/skulls on ground, pillars from TOP/BOTTOM)

## Deviations from Plan

None - plan executed as written.

Note: Task 2 (StaticHazard class) was previously created during 03-02 execution as a blocking fix when the import was needed by LevelManager. The code met all plan requirements - only Task 1 needed to be executed in this session.

## Issues Encountered
None - all code compiled and tests passed.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- StaticHazard entities ready for instantiation from level data
- getBounds() compatible with CollisionSystem.checkAABB() for hazard collision
- Hazard sprites cached and renderable via existing sprite pipeline
- Phase 4 can now implement pit death using floor collision
- Phase 5 can implement hazard collision using StaticHazard.getBounds()

---
*Phase: 03-level-system-static-hazards*
*Completed: 2026-01-25*
