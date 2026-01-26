---
phase: 08-snoopy-sprite-title-screen
plan: 02
subsystem: sprites
tags: [bitmask, sprite, collision, animation, c64]

# Dependency graph
requires:
  - phase: 08-01
    provides: ternary bitmask support with outlineColor parameter
provides:
  - 24x21 multi-color Snoopy sprite bitmasks with black outline
  - Updated player collision dimensions (24x21)
  - Correct ground positioning with new sprite height
affects: [08-03, 08-04, visual-parity-testing]

# Tech tracking
tech-stack:
  added: []
  patterns: [ternary bitmask sprites (0=transparent, 1=outline, 2=fill)]

key-files:
  created: []
  modified:
    - src/sprites/SnoopySprites.ts
    - src/sprites/SpriteRenderer.ts
    - src/entities/Player.ts
    - src/main.ts

key-decisions:
  - "24x21 sprite dimensions based on C64 reference analysis"
  - "Ternary encoding: 0=transparent, 1=black outline, 2=white fill"
  - "Subtle walk animation with 2-3 pixel leg shift (not dramatic scissor)"

patterns-established:
  - "Multi-color sprite encoding with ternary bitmasks"
  - "Eye dot as '1' pixel in white face area for visibility"

# Metrics
duration: 5min
completed: 2026-01-26
---

# Phase 8 Plan 2: 24x21 Snoopy Sprites Summary

**24x21 multi-color Snoopy sprites with black outline, white fill, visible eye dot, and subtle walk animation**

## Performance

- **Duration:** 5 min
- **Started:** 2026-01-26T11:13:35Z
- **Completed:** 2026-01-26T11:18:35Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- Created accurate 24x21 ternary sprite bitmasks from C64 reference screenshots
- Implemented black outline (#000000) and white fill (#FFFFFF) rendering
- Updated Player collision dimensions to match new sprite size (24x21)
- Corrected STARTING_Y for proper ground positioning

## Task Commits

Each task was committed atomically:

1. **Task 1: Create 24x21 multi-color sprite bitmasks** - `5bfe758` (feat)
2. **Task 2: Update SpriteRenderer cache and tempCanvas** - `2bd3e73` (feat)
3. **Task 3: Update Player class and STARTING_Y** - `6d75fe6` (feat)

## Files Created/Modified
- `src/sprites/SnoopySprites.ts` - 24x21 ternary bitmasks for 5 poses (IDLE, WALK1, WALK2, JUMP, DEAD)
- `src/sprites/SpriteRenderer.ts` - Pass outlineColor to createSpriteFromBitmask()
- `src/entities/Player.ts` - width=24, height=21
- `src/main.ts` - STARTING_Y = SCREEN.GROUND_Y - 21

## Decisions Made
- Used 24x21 dimensions based on careful analysis of C64 reference screenshots
- Eye dot encoded as '1' (outline color) within white face area for visibility
- Walk animation designed as subtle shuffle (2-3 pixel leg movement) per reference
- Dead sprite is vertically inverted idle (not a separate pose design)

## Deviations from Plan
None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Sprite system ready for title screen integration (08-03)
- Player collision uses new dimensions automatically
- Walk animation frames ready for testing in-game

---
*Phase: 08-snoopy-sprite-title-screen*
*Completed: 2026-01-26*
