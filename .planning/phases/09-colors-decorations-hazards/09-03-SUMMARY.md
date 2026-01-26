---
phase: 09-colors-decorations-hazards
plan: 03
subsystem: rendering
tags: [sprites, hazards, ternary-encoding, c64-colors, skulls, spikes]

# Dependency graph
requires:
  - phase: 09-01
    provides: C64_COLORS.HAZARD and C64_COLORS.WHITE constants
  - phase: 08-01
    provides: createSpriteFromBitmask with outlineColor support
provides:
  - Black skull sprites with white eye holes
  - Black spike sprites
  - Ternary encoding for hazard bitmasks
affects: [phase-10, visual-verification]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Ternary bitmask encoding for multi-color sprites"
    - "outlineColor parameter for body/fill separation"

key-files:
  created: []
  modified:
    - src/sprites/HazardSprites.ts
    - src/sprites/SpriteRenderer.ts

key-decisions:
  - "Eye holes at rows 5-6, columns 4-5 and 10-11 (2x2 symmetric)"
  - "Ternary encoding: 0=transparent, 1=black body, 2=white eyes"

patterns-established:
  - "Hazard ternary encoding: same pattern as Snoopy sprites"

# Metrics
duration: 2min
completed: 2026-01-26
---

# Phase 9 Plan 3: Hazard Sprite Colors Summary

**Black skulls with white eye holes and black spikes using ternary bitmask encoding**

## Performance

- **Duration:** 2 min
- **Started:** 2026-01-26T14:21:56Z
- **Completed:** 2026-01-26T14:23:35Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- Updated SKULL_SPRITE with ternary encoding (0/1/2) for white eye holes
- Updated initHazardCache to render hazards with correct C64 colors
- Spikes render solid black, skulls render black with white eyes

## Task Commits

Each task was committed atomically:

1. **Task 1: Update SKULL_SPRITE with ternary encoding** - `f6c818a` (feat)
2. **Task 2: Update initHazardCache for black hazards** - `df0e463` (feat)

## Files Created/Modified
- `src/sprites/HazardSprites.ts` - Added ternary encoding to SKULL_SPRITE, updated header comments
- `src/sprites/SpriteRenderer.ts` - Imported C64_COLORS, updated initHazardCache for black hazards

## Decisions Made
- Eye holes positioned at rows 5-6, columns 4-5 and 10-11 (symmetric 2x2 pattern)
- Used same ternary encoding pattern as Snoopy sprites (0=transparent, 1=outline, 2=fill)
- '1' pixels become black body (outlineColor=HAZARD), '2' pixels become white eyes (fillColor=WHITE)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Hazard sprites now render with authentic C64 colors
- Ready for Phase 10 (water and level layout)
- All sprite rendering now uses proper C64 palette

---
*Phase: 09-colors-decorations-hazards*
*Completed: 2026-01-26*
