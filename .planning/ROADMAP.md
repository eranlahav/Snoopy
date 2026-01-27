# Roadmap: Snoopy C64 Game Recreation

## Overview

This roadmap continues from v1.0 (phases 1-7) to deliver v2.0 visual parity with the original C64 game. The structure prioritizes sprite accuracy first (the most visible element), then environment updates, then final polish passes with side-by-side verification.

## Phases

**Phase Numbering:**
- Phases 1-7: v1.0 MVP (SHIPPED)
- Phases 8-11: v2.0 Visual Parity (CURRENT)

---

### v1.0 Phases (COMPLETE)

- [x] **Phase 1: Core Engine + Pixel-Perfect Rendering** — Complete
- [x] **Phase 2: Player Physics + Stiff Controls** — Complete
- [x] **Phase 3: Level System + Static Hazards** — Complete
- [x] **Phase 4: Game State + Core Loop** — Complete
- [x] **Phase 5: Audio System** — Complete
- [x] **Phase 6: Complex Entities** — Complete
- [x] **Phase 7: All 20 Levels + Polish** — Complete

---

### v2.0 Phases (Visual Parity)

### Phase 8: Snoopy Sprite + Title Screen
**Goal**: Accurate Snoopy sprite and authentic title screen
**Depends on**: Phase 7 (v1.0 complete)
**Requirements**: SPRITE-01 through SPRITE-06, TITLE-01 through TITLE-05
**Success Criteria** (what must be TRUE):
  1. Snoopy sprite matches Screenshots/snoopy-sprite_*.png when compared side-by-side
  2. Snoopy size is larger (~24x21) with black outline visible
  3. Walk animation frames match original shuffle style
  4. Title screen displays all original text elements
  5. Title screen Snoopy sprite matches original position and appearance
**Plans:** 4 plans
Plans:
- [x] 08-01-PLAN.md — Multi-color sprite infrastructure + GameMode.TITLE_SCREEN
- [x] 08-02-PLAN.md — New 24x21 Snoopy sprites + Player dimensions
- [x] 08-03-PLAN.md — Title screen rendering module
- [x] 08-04-PLAN.md — Integration + human verification

### Phase 9: Colors + Decorations + Hazard Sprites
**Goal**: Correct color palette and visual elements matching original
**Depends on**: Phase 8
**Requirements**: COLOR-01 through COLOR-04, DECOR-01 through DECOR-03, HAZ-01 through HAZ-03
**Success Criteria** (what must be TRUE):
  1. Background is light gray (not cyan) matching Screenshots/snoopy_*.png
  2. Floor is green grass shade matching original
  3. Brown wooden fences appear at both screen edges
  4. Skulls render as black with white eye holes
  5. Spikes render as solid black triangles
  6. Laser beams/pillars render as blue vertical bars
**Plans:** 5 plans
Plans:
- [x] 09-01-PLAN.md — Update C64_COLORS with authentic palette
- [x] 09-02-PLAN.md — Create FenceSprites module
- [x] 09-03-PLAN.md — Update hazard sprites (black skulls, spikes)
- [x] 09-04-PLAN.md — Update LaserBeam to blue color
- [x] 09-05-PLAN.md — Integration + human verification

### Phase 10: Water + Level Layout Alignment
**Goal**: Water visuals in pits and verified level positions
**Depends on**: Phase 9
**Requirements**: WATER-01 through WATER-03, LAYOUT-01 through LAYOUT-06, HUD-01, HUD-02
**Success Criteria** (what must be TRUE):
  1. Pit areas show blue water fill (not just empty gaps)
  2. Wooden platforms appear brown over blue water
  3. Level 1 pit position matches snoopy_7.png exactly
  4. Level 5 skull positions match snoopy_1.png exactly
  5. Level 6-8 water/platform layouts match snoopy_4.png, snoopy_5.png
  6. HUD matches original style and positioning
**Plans:** 4 plans
Plans:
- [x] 10-01-PLAN.md — Add water rendering to pit areas
- [x] 10-02-PLAN.md — Audit and adjust level layouts
- [x] 10-03-PLAN.md — HUD verification and adjustments
- [x] 10-04-PLAN.md — Integration + human verification

### Phase 11: Visual Verification Pass
**Goal**: Side-by-side comparison and final adjustments
**Depends on**: Phase 10
**Requirements**: All v2 requirements verified
**Success Criteria** (what must be TRUE):
  1. Each level compared side-by-side with original screenshot
  2. Snoopy sprite indistinguishable from original when scaled
  3. Color palette matches C64 exactly
  4. All decorative elements present and positioned correctly
  5. Human verification sign-off on visual parity
**Plans:** 5 plans
Plans:
- [ ] 11-01-PLAN.md — Title Screen verification
- [ ] 11-02-PLAN.md — Snoopy Sprite + Color Palette verification
- [ ] 11-03-PLAN.md — Decorations + Hazards + Water verification
- [ ] 11-04-PLAN.md — Level Layout + HUD verification
- [ ] 11-05-PLAN.md — Gap closure + Final sign-off

---

## Progress

**Execution Order:**
Phases execute in numeric order: 8 -> 9 -> 10 -> 11

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Core Engine + Pixel-Perfect Rendering | 3/3 | Complete | 2026-01-25 |
| 2. Player Physics + Stiff Controls | 3/3 | Complete | 2026-01-25 |
| 3. Level System + Static Hazards | 5/5 | Complete | 2026-01-25 |
| 4. Game State + Core Loop | 3/3 | Complete | 2026-01-25 |
| 5. Audio System | 2/2 | Complete | 2026-01-25 |
| 6. Complex Entities | 7/7 | Complete | 2026-01-25 |
| 7. All 20 Levels + Polish | 6/6 | Complete | 2026-01-26 |
| 8. Snoopy Sprite + Title Screen | 4/4 | Complete | 2026-01-26 |
| 9. Colors + Decorations + Hazards | 5/5 | Complete | 2026-01-26 |
| 10. Water + Level Layout Alignment | 4/4 | Complete | 2026-01-27 |
| 11. Visual Verification Pass | 0/5 | Not Started | — |

---
*Roadmap updated: 2026-01-26*
*v1.0 complete: 2026-01-26*
*v2.0 phases: 8-11*
*Total requirements: 32 | Phases: 4 | Target depth: standard*
