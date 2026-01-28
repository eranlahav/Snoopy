# Roadmap: Snoopy C64 Game Recreation

## Milestones

- ✅ **v1.0 MVP** - Phases 1-7 (shipped 2026-01-26)
- ✅ **v2.0 Visual Parity** - Phases 8-11 (shipped 2026-01-27)
- 🚧 **v3.0 Extended Visual Accuracy** - Phases 12-16 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-7) - SHIPPED 2026-01-26</summary>

### Phase 1: Engine Foundation
**Goal**: Working game loop with canvas rendering
**Plans**: 4 plans

Plans:
- [x] 01-01: Dual-canvas architecture with fixed timestep
- [x] 01-02: Player entity with authentic physics
- [x] 01-03: Camera system and collision detection
- [x] 01-04: Input handling and game state

### Phase 2: Entity System
**Goal**: Complete hazard and platform entities
**Plans**: 5 plans

Plans:
- [x] 02-01: Moving spike patterns
- [x] 02-02: Elevator platforms
- [x] 02-03: Laser hazards
- [x] 02-04: Gates and triggers
- [x] 02-05: Entity collision system

### Phase 3: Level System
**Goal**: All 20 levels playable
**Plans**: 3 plans

Plans:
- [x] 03-01: JSON level data structure
- [x] 03-02: Level loader and renderer
- [x] 03-03: Level progression and transitions

### Phase 4: Game State
**Goal**: Lives, scoring, and game over
**Plans**: 2 plans

Plans:
- [x] 04-01: Lives and death system
- [x] 04-02: Scoring and level tracking

### Phase 5: Audio System
**Goal**: Music and sound effects
**Plans**: 3 plans

Plans:
- [x] 05-01: Chiptune music player (The Entertainer)
- [x] 05-02: Sound effect generation
- [x] 05-03: Audio controls (mute/unmute)

### Phase 6: Special Features
**Goal**: Original game mechanics
**Plans**: 4 plans

Plans:
- [x] 06-01: Invisible hazards
- [x] 06-02: Hidden player mode
- [x] 06-03: Dark mode levels
- [x] 06-04: Loop-back speed system

### Phase 7: Quality of Life
**Goal**: Modern conveniences
**Plans**: 3 plans

Plans:
- [x] 07-01: Pause functionality
- [x] 07-02: Fullscreen mode
- [x] 07-03: Title screen and UI polish

</details>

<details>
<summary>✅ v2.0 Visual Parity (Phases 8-11) - SHIPPED 2026-01-27</summary>

### Phase 8: PNG Sprite System
**Goal**: Replace programmatic sprites with pixel-perfect PNG rendering
**Plans**: 5 plans

Plans:
- [x] 08-01: PNG sprite loader with 25% scaling
- [x] 08-02: Snoopy sprite integration
- [x] 08-03: Hazard sprite conversion
- [x] 08-04: Fence sprite rendering
- [x] 08-05: Title logo sprite

### Phase 9: Color Palette Accuracy
**Goal**: Match C64 16-color palette exactly
**Plans**: 3 plans

Plans:
- [x] 09-01: Background and floor colors
- [x] 09-02: Water rendering in pit areas
- [x] 09-03: Entity color corrections

### Phase 10: Level Layout Alignment
**Goal**: Pixel-perfect positioning against original screenshots
**Plans**: 5 plans

Plans:
- [x] 10-01: Stage verification framework
- [x] 10-02: Layout alignment corrections
- [x] 10-03: HUD positioning verification
- [x] 10-04: Multi-stage validation
- [x] 10-05: Final visual audit

### Phase 11: Visual Verification
**Goal**: Comprehensive visual accuracy validation
**Plans**: 5 plans

Plans:
- [x] 11-01: Screenshot comparison system
- [x] 11-02: Sprite detail verification
- [x] 11-03: Color accuracy validation
- [x] 11-04: Animation timing checks
- [x] 11-05: Visual regression suite

</details>

### 🚧 v3.0 Extended Visual Accuracy (In Progress)

**Milestone Goal:** Frame-accurate visual fidelity based on video analysis of original C64 gameplay - color-cycling title, and correcting stage mechanics discovered from gameplay footage.

#### Phase 12: Title Screen Enhancements
**Goal**: Rainbow color-cycling and demo walk on title screen
**Depends on**: Phase 11 (v2.0 complete)
**Requirements**: TITL-01, TITL-02, TITL-03, TITL-04, TITL-05
**Success Criteria** (what must be TRUE):
  1. "SNOOPY" letters display in different C64 palette colors
  2. Letter colors cycle through palette every 10 frames creating rainbow effect
  3. Snoopy sprite auto-walks across title screen continuously
  4. Demo walk loops until user presses key to start game
  5. Title text layout matches original (RADARSOFT header, copyright footer)
**Plans**: 1 plan

Plans:
- [x] 12-01-PLAN.md — Color cycling logo and demo walk animation

#### Phase 13: Stage 1-3 Corrections
**Goal**: Fix layout and hazard positioning in early stages
**Depends on**: Phase 12
**Requirements**: STG1-01, STG1-02, STG2-01, STG2-02, STG3-01, STG3-02, STG3-03
**Success Criteria** (what must be TRUE):
  1. Stage 1: Floor gap positioned at screen center (~40px wide), fences at x=32 and x=288
  2. Stage 2: Three static spikes at x=80, x=160, x=240 with correct dimensions (32x16)
  3. Stage 3: Blue water renders in pit with brown raft platform and black support posts
**Plans**: 2 plans

Plans:
- [x] 13-01-PLAN.md — Sprite config corrections (fence positions, spike dimensions)
- [x] 13-02-PLAN.md — Level data corrections (spike positions, water level, support posts)

#### Phase 14: Stage 4 Static Hazards
**Goal**: Replace falling lasers with static hanging blue bars from ceiling
**Depends on**: Phase 13
**Requirements**: STG4-01, STG4-02, STG4-03, STG4-04
**Success Criteria** (what must be TRUE):
  1. Blue bars hang statically from ceiling (no falling behavior)
  2. Bars positioned at x=80, x=120, x=200, x=240 with correct dimensions (8x40)
  3. Small floor spike appears near right fence at x=280
  4. Player dies on contact with bars (touch detection works correctly)
**Plans**: 1 plan

Plans:
- [x] 14-01-PLAN.md — Add HANGING_BAR hazard type and update Level 4

#### Phase 15: Stage 5 Falling Skulls
**Goal**: Continuous skull spawning system from top of screen
**Depends on**: Phase 14
**Requirements**: STG5-01, STG5-02, STG5-03, STG5-04
**Success Criteria** (what must be TRUE):
  1. Skulls spawn from top of screen at random x positions
  2. Skulls fall continuously at speed=2 (constant descent)
  3. New skulls spawn at configurable rate (~60 frames between spawns)
  4. Skull collision with player triggers death
**Plans**: 1 plan

Plans:
- [x] 15-01-PLAN.md — FallingSkullSpawner entity and Level 5 conversion

#### Phase 16: Stage 6 Lava Platforms
**Goal**: Red water with dual moving platforms
**Depends on**: Phase 15
**Requirements**: STG6-01, STG6-02, STG6-03
**Success Criteria** (what must be TRUE):
  1. Water renders in red/pink color (#D07070) suggesting lava or acid
  2. Two brown platforms move horizontally over red water
  3. Platforms move in synchronized or opposing patterns for navigation challenge
**Plans**: TBD

Plans:
- [ ] 16-01: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 12 → 13 → 14 → 15 → 16

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Engine Foundation | v1.0 | 4/4 | Complete | 2026-01-26 |
| 2. Entity System | v1.0 | 5/5 | Complete | 2026-01-26 |
| 3. Level System | v1.0 | 3/3 | Complete | 2026-01-26 |
| 4. Game State | v1.0 | 2/2 | Complete | 2026-01-26 |
| 5. Audio System | v1.0 | 3/3 | Complete | 2026-01-26 |
| 6. Special Features | v1.0 | 4/4 | Complete | 2026-01-26 |
| 7. Quality of Life | v1.0 | 3/3 | Complete | 2026-01-26 |
| 8. PNG Sprite System | v2.0 | 5/5 | Complete | 2026-01-27 |
| 9. Color Palette Accuracy | v2.0 | 3/3 | Complete | 2026-01-27 |
| 10. Level Layout Alignment | v2.0 | 5/5 | Complete | 2026-01-27 |
| 11. Visual Verification | v2.0 | 5/5 | Complete | 2026-01-27 |
| 12. Title Screen Enhancements | v3.0 | 1/1 | Complete | 2026-01-28 |
| 13. Stage 1-3 Corrections | v3.0 | 2/2 | Complete | 2026-01-28 |
| 14. Stage 4 Static Hazards | v3.0 | 1/1 | Complete | 2026-01-28 |
| 15. Stage 5 Falling Skulls | v3.0 | 1/1 | Complete | 2026-01-28 |
| 16. Stage 6 Lava Platforms | v3.0 | 0/? | Not started | - |

---
*v3.0 Extended Visual Accuracy roadmap created: 2026-01-28*
