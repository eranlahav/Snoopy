---
phase: 13-stage-1-3-corrections
plan: 01
subsystem: ui
tags: [sprites, fence, spike, hazard, c64]

# Dependency graph
requires:
  - phase: 08-visual-parity
    provides: PNG sprite loading infrastructure
provides:
  - Updated fence positions (inset from screen edges)
  - Larger spike sprites (32x16 vs 16x8)
affects: [stage-1, stage-2, stage-3, any level with fences/spikes]

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - src/sprites/FenceSprites.ts
    - src/sprites/HazardSprites.ts

key-decisions:
  - "Fence inset 32px from each edge to match C64 original"
  - "Spike dimensions doubled (32x16) to match video analysis"

patterns-established: []

# Metrics
duration: 5min
completed: 2026-01-28
---

# Phase 13 Plan 01: Sprite Config Corrections Summary

**Updated fence X positions (32/288 inset) and spike dimensions (32x16) to match C64 original**

## Performance

- **Duration:** 5 min
- **Started:** 2026-01-28T20:51:00Z
- **Completed:** 2026-01-28T20:56:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Fences now render inset 32px from screen edges matching STG1-02
- Spikes render at 32x16 pixels (2x previous size) matching STG2-02
- Both changes apply globally to all levels using these sprites

## Task Commits

Each task was committed atomically:

1. **Task 1: Update fence X positions** - `62878a8` (feat)
2. **Task 2: Update spike dimensions and bitmask** - `f8b5326` (feat)

## Files Created/Modified
- `src/sprites/FenceSprites.ts` - Updated FENCE_CONFIG with LEFT_X=32, RIGHT_X=288
- `src/sprites/HazardSprites.ts` - Updated spike to 32x16 dimensions and new bitmask

## Decisions Made
- Fence positions: LEFT_X=32 and RIGHT_X=288 (inset 32px from each edge)
- Spike proportions: 32x16 with gradual triangle expansion from 2px tip to 32px base

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Fence and spike sprites now match C64 original proportions
- Ready for Plan 02: Level layout corrections (bird positions, spike placement)
- All changes global - affect every level using fences/spikes automatically

---
*Phase: 13-stage-1-3-corrections*
*Completed: 2026-01-28*
