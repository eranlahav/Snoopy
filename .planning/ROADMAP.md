# Roadmap: Snoopy C64 Game Recreation

## Overview

This roadmap delivers a faithful web-based recreation of the 1984 C64 Snoopy platformer. The structure prioritizes establishing authentic "feel" (rendering, physics) before content implementation, ensuring all 20 levels build on a proven foundation. Each phase delivers something coherent and verifiable, with the core gameplay loop playable by Phase 4.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Core Engine + Pixel-Perfect Rendering** - Canvas foundation with correct scaling and game loop
- [x] **Phase 2: Player Physics + Stiff Controls** - Snoopy movement that matches original feel
- [x] **Phase 3: Level System + Static Hazards** - JSON-driven levels with basic collision
- [x] **Phase 4: Game State + Core Loop** - Lives, progression, death mechanics
- [x] **Phase 5: Audio System** - Music and sound effects
- [x] **Phase 6: Complex Entities** - Moving hazards, elevators, lasers, platforms
- [x] **Phase 7: All 20 Levels + Polish** - Complete content, special effects, QoL features

## Phase Details

### Phase 1: Core Engine + Pixel-Perfect Rendering
**Goal**: Establish the visual and timing foundation that all gameplay builds upon
**Depends on**: Nothing (first phase)
**Requirements**: ENG-01, ENG-02, ENG-03, ENG-04, RND-01, RND-02, RND-03, RND-04, RND-06
**Success Criteria** (what must be TRUE):
  1. Game canvas displays at 1024x768 with crisp, non-blurry pixels
  2. A test sprite renders with visible individual pixels (no smoothing artifacts)
  3. Game loop runs at stable 60fps as shown by frame counter
  4. Arrow keys register input with no perceptible lag
  5. Background shows correct C64 cyan color with black top bar
**Plans**: 3 plans

Plans:
- [x] 01-01-PLAN.md - Project setup + dual-canvas pixel-perfect renderer
- [x] 01-02-PLAN.md - Fixed timestep game loop + keyboard input polling
- [x] 01-03-PLAN.md - Test sprite + human verification

### Phase 2: Player Physics + Stiff Controls
**Goal**: Implement Snoopy's movement that matches the original's unforgiving feel
**Depends on**: Phase 1
**Requirements**: PLR-01, PLR-02, PLR-03, PLR-04, PLR-05, PLR-06, COL-02, RND-05
**Success Criteria** (what must be TRUE):
  1. Snoopy walks left/right at consistent speed with shuffling animation
  2. Jump commits to fixed arc - pressing opposite direction mid-jump has no effect
  3. Snoopy lands on floor and cannot fall through solid ground
  4. Death animation plays when triggered (freeze, flash, flip sequence)
  5. Physics feels "stiff" not "smooth" - immediate response, no acceleration curves
**Plans**: 3 plans

Plans:
- [x] 02-01-PLAN.md - Player state machine + physics foundation
- [x] 02-02-PLAN.md - Sprite rendering from bitmask data
- [x] 02-03-PLAN.md - Ground collision + death animation + verification

### Phase 3: Level System + Static Hazards
**Goal**: Data-driven level loading with basic hazard collision
**Depends on**: Phase 2
**Requirements**: LVL-01, LVL-02, LVL-03, LVL-04, LVL-05, LVL-06, ENT-07, COL-01, COL-03, COL-04
**Success Criteria** (what must be TRUE):
  1. Level 1 loads from JSON and displays correct pit layout
  2. Snoopy dies instantly when touching spike or skull hazards
  3. Snoopy dies when falling into pits
  4. Reaching right edge of level loads next level
  5. First 5 levels are playable from start to finish
**Plans**: 5 plans

Plans:
- [x] 03-01-PLAN.md - Level data types and definitions (levels 1-5)
- [x] 03-02-PLAN.md - LevelManager + floor collision system
- [x] 03-03-PLAN.md - StaticHazard entity + hazard sprite rendering
- [x] 03-04-PLAN.md - Game integration + all 5 levels playable
- [x] 03-05-PLAN.md - Human verification checkpoint

### Phase 4: Game State + Core Loop
**Goal**: Complete core gameplay loop with lives, death, and game over
**Depends on**: Phase 3
**Requirements**: GS-01, GS-02, GS-03, GS-04, GS-05, GS-06, GS-07, LVL-20
**Success Criteria** (what must be TRUE):
  1. Player starts with 3 lives shown in top bar
  2. Death instantly resets level (hard cut, no fade) and decrements lives
  3. Zero lives triggers game over and returns to title screen
  4. Level name displays in top bar with typing effect between levels
  5. Score updates and displays correctly in top bar
**Plans**: 3 plans

Plans:
- [x] 04-01-PLAN.md - GameStateManager class + types + HUD rendering
- [x] 04-02-PLAN.md - Death/reset/game-over flow + level transitions
- [x] 04-03-PLAN.md - Human verification checkpoint

### Phase 5: Audio System
**Goal**: Authentic chiptune music and sound effects
**Depends on**: Phase 1 (can develop in parallel with Phases 3-4)
**Requirements**: AUD-01, AUD-02, AUD-03, AUD-04, AUD-05, AUD-06
**Success Criteria** (what must be TRUE):
  1. "The Entertainer" plays on continuous loop during gameplay
  2. Music continues through death sequence (does NOT restart)
  3. Jump produces rising "bloop" sound effect
  4. Death produces harsh buzz/crunch sound
  5. First user click/keypress enables audio (handles autoplay policy)
**Plans**: 2 plans

Plans:
- [x] 05-01-PLAN.md - AudioManager singleton + sound effects (jump, walk, death)
- [x] 05-02-PLAN.md - MusicPlayer + game integration + verification

### Phase 6: Complex Entities
**Goal**: Moving hazards, timed elements, and interactive platforms
**Depends on**: Phase 3
**Requirements**: ENT-01, ENT-02, ENT-03, ENT-04, ENT-05, ENT-06, COL-05, LVL-07, LVL-08, LVL-09, LVL-10, LVL-11, LVL-12
**Success Criteria** (what must be TRUE):
  1. Moving spikes travel back and forth at correct speed (ping-pong)
  2. Elevator rises when Snoopy touches it, holds at top, then falls
  3. Lasers toggle on/off with visible beam matching collision box
  4. Snoopy inherits velocity when standing on moving platforms
  5. Levels 6-12 are playable with all entity types working
**Plans**: 7 plans

Plans:
- [x] 06-01-PLAN.md - DynamicEntity base class + MovingSpike entity
- [x] 06-02-PLAN.md - MovingPlatform with velocity inheritance
- [x] 06-03-PLAN.md - Elevator state machine
- [x] 06-04-PLAN.md - LaserBeam timed hazard
- [x] 06-05-PLAN.md - MovingGate + FallingObject entities
- [x] 06-06-PLAN.md - Integration + levels 6-12 data
- [x] 06-07-PLAN.md - Human verification checkpoint

### Phase 7: All 20 Levels + Polish
**Goal**: Complete game content with special effects and quality-of-life features
**Depends on**: Phase 4, Phase 5, Phase 6
**Requirements**: LVL-13, LVL-14, LVL-15, LVL-16, LVL-17, LVL-18, LVL-19, LOOP-01, LOOP-02, LOOP-03, LOOP-04, QOL-01, QOL-02, QOL-03, QOL-04, QOL-05
**Success Criteria** (what must be TRUE):
  1. All 20 levels playable from start to finish
  2. Level 13 has invisible hazards (collision without visible sprite)
  3. Level 19 hides Snoopy sprite (player controls invisible character)
  4. Level 20 uses dark background palette
  5. After completing level 20, "WELL DONE" displays and game restarts at level 1 with 10% speed increase
  6. Pause (P), mute (M), fullscreen (F) work correctly
**Plans**: 6 plans

Plans:
- [x] 07-01-PLAN.md - Core infrastructure (speed multiplier, pause state, audio mute)
- [x] 07-02-PLAN.md - Level flags and InvisibleHazard entity
- [x] 07-03-PLAN.md - Levels 13-20 data definitions
- [x] 07-04-PLAN.md - QoL features (P/M/F keys) and special level rendering
- [x] 07-05-PLAN.md - Game loop-back system (WELL DONE, speed increase)
- [x] 07-06-PLAN.md - Human verification checkpoint

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7

Note: Phase 5 (Audio) can develop in parallel with Phases 3-4 if desired.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Core Engine + Pixel-Perfect Rendering | 3/3 | Complete | 2026-01-25 |
| 2. Player Physics + Stiff Controls | 3/3 | Complete | 2026-01-25 |
| 3. Level System + Static Hazards | 5/5 | Complete | 2026-01-25 |
| 4. Game State + Core Loop | 3/3 | Complete | 2026-01-25 |
| 5. Audio System | 2/2 | Complete | 2026-01-25 |
| 6. Complex Entities | 7/7 | Complete | 2026-01-25 |
| 7. All 20 Levels + Polish | 6/6 | Complete | 2026-01-26 |

---
*Roadmap created: 2026-01-24*
*Phase 1 planned: 2026-01-24*
*Phase 1 complete: 2026-01-25*
*Phase 2 planned: 2026-01-25*
*Phase 2 complete: 2026-01-25*
*Phase 3 planned: 2026-01-25*
*Phase 3 complete: 2026-01-25*
*Phase 4 planned: 2026-01-25*
*Phase 4 complete: 2026-01-25*
*Phase 5 planned: 2026-01-25*
*Phase 5 complete: 2026-01-25*
*Phase 6 planned: 2026-01-25*
*Phase 6 complete: 2026-01-25*
*Phase 7 planned: 2026-01-26*
*Phase 7 complete: 2026-01-26*
*Total requirements: 64 | Phases: 7 | Target depth: standard*
