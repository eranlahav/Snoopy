---
phase: 03-level-system-static-hazards
plan: 01
subsystem: data
tags: [typescript, level-design, sprites, bitmask]

# Dependency graph
requires:
  - phase: 02-player-physics-stiff-controls
    provides: Player physics system and sprite bitmask pattern
provides:
  - Level and EntityDef TypeScript interfaces
  - First 5 level definitions with layouts and entities
  - Hazard sprite bitmasks (spike, skull, pillar)
affects: [03-02, 03-03, phase-6-moving-hazards]

# Tech tracking
tech-stack:
  added: []
  patterns: [level-data-array, entity-def-pattern, hazard-bitmask-format]

key-files:
  created:
    - src/data/levels.ts
    - src/sprites/HazardSprites.ts
  modified:
    - src/types.ts

key-decisions:
  - "Layout array uses 10 columns (32px each) for pit/solid/spike"
  - "Entity x positions in native 320px coordinates"
  - "MOVING_SPIKE as placeholder static spike for Phase 6"

patterns-established:
  - "Level data: 10-element layout array (0=pit, 1=solid, 2=spike)"
  - "EntityDef: type + x + optional y/width/height/from"
  - "Hazard sprites: Same string[] bitmask format as player sprites"

# Metrics
duration: 2min
completed: 2026-01-25
---

# Phase 3 Plan 1: Level Data Structures Summary

**Level and entity type definitions with 5 level layouts and hazard sprite bitmasks**

## Performance

- **Duration:** 2 min (89 seconds)
- **Started:** 2026-01-25T07:53:53Z
- **Completed:** 2026-01-25T07:55:22Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- Level and EntityDef TypeScript interfaces for type-safe level data
- First 5 levels defined with varied hazard layouts (pits, spikes, pillars, skulls)
- Hazard sprite bitmasks following established SnoopySprites.ts pattern

## Task Commits

Each task was committed atomically:

1. **Task 1: Add level and entity type definitions** - `8cd21f3` (feat)
2. **Task 2: Create level data for levels 1-5** - `3852430` (feat)
3. **Task 3: Create hazard sprite bitmask data** - `e1cdd1c` (feat)

## Files Created/Modified
- `src/types.ts` - Added Level, EntityDef, HazardType, EntityType interfaces
- `src/data/levels.ts` - Level definitions for levels 1-5 with layouts and entities
- `src/sprites/HazardSprites.ts` - SPIKE_SPRITE, SKULL_SPRITE, PILLAR_WIDTH, HAZARD_CONFIG

## Decisions Made
- Layout uses 10-column array (32px per column) with 0=pit, 1=solid, 2=spike
- Entity x positions stored in native 320px coordinate system
- Level 4 (MOVING_SPIKE) gets static placeholder until Phase 6
- Hazard sprites use same bitmask format as SnoopySprites for consistency

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Level data structures ready for LevelManager (03-02)
- Hazard sprites ready for HazardRenderer (03-03)
- All TypeScript compiles cleanly

---
*Phase: 03-level-system-static-hazards*
*Completed: 2026-01-25*
