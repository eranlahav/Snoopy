# Requirements: Snoopy C64 Game Recreation

**Defined:** 2026-01-24
**Core Value:** Authentic recreation of the original C64 game experience - same visuals, same physics, same level designs - but running smoothly at modern resolutions

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Core Engine

- [ ] **ENG-01**: Game runs at fixed 60fps timestep with consistent physics across all browsers
- [ ] **ENG-02**: Keyboard input polling (arrow keys for movement, space/up for jump)
- [ ] **ENG-03**: Game loop updates physics at fixed rate, renders with interpolation
- [ ] **ENG-04**: Canvas rendering system with dual-layer approach (render 320x200, display 1024x768)

### Player Character

- [ ] **PLR-01**: Snoopy has state machine (IDLE, WALK, JUMP, FALL, DEAD) with valid transitions
- [ ] **PLR-02**: Walk animation plays when moving (2-3 frame shuffle at correct speed)
- [ ] **PLR-03**: Jump has fixed arc with no mid-air control (committed trajectory)
- [ ] **PLR-04**: Physics constants match original (GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2)
- [ ] **PLR-05**: Death animation plays on collision (freeze/flash/flip upside down)
- [ ] **PLR-06**: Sprite rendered from original bitmask data with C64 colors

### Collision Detection

- [ ] **COL-01**: Pixel-perfect collision detection between Snoopy and hazards
- [ ] **COL-02**: Floor collision prevents falling through solid ground
- [ ] **COL-03**: Pit collision causes death when falling below threshold
- [ ] **COL-04**: Hazard collision (spikes, enemies, lasers) triggers instant death
- [ ] **COL-05**: Platform collision allows standing on moving platforms

### Level System

- [ ] **LVL-01**: JSON level data loader reads level definitions
- [ ] **LVL-02**: Level 1 "LOOK OUT SNOOPY" (single pit jump)
- [ ] **LVL-03**: Level 2 "JUMPING SNOOPY" (triangular spike hazards)
- [ ] **LVL-04**: Level 3 "TAKE CARE SNOOPY" (vertical pillar obstacles)
- [ ] **LVL-05**: Level 4 "GOOD LUCK SNOOPY" (moving triangle hazard)
- [ ] **LVL-06**: Level 5 "BEWARE SNOOPY" (skull hazards on floor)
- [ ] **LVL-07**: Level 6 "IT'S POSSIBLE SNOOPY" (moving logs like Frogger)
- [ ] **LVL-08**: Level 7 "UP YOU GO SNOOPY" (elevator platform mechanic)
- [ ] **LVL-09**: Level 8 "YOU CAN DO IT" (moving platforms over pit)
- [ ] **LVL-10**: Level 9 "LASERS" (timed laser beams)
- [ ] **LVL-11**: Level 10 "MORE LASERS" (faster laser timing)
- [ ] **LVL-12**: Level 11 "IT'S EASY" (moving box gates)
- [ ] **LVL-13**: Level 12 "GOOD DOG SNOOPY" (falling objects from sky)
- [ ] **LVL-14**: Level 13 "IT'S INVISIBLE" (invisible hazard blocks)
- [ ] **LVL-15**: Level 14 "CATCH IT" (fast-moving projectile)
- [ ] **LVL-16**: Level 17 "FIGURE IT" (puzzle mechanics)
- [ ] **LVL-17**: Level 19 "WHERE IS SNOOPY?" (invisible player sprite)
- [ ] **LVL-18**: Level 20 "AT NIGHT" (dark background, final gauntlet)
- [ ] **LVL-19**: Remaining levels (15, 16, 18) with their unique mechanics
- [ ] **LVL-20**: Level titles display between stages with typing effect

### Entity System

- [ ] **ENT-01**: Moving spike entity (ping-pong horizontal movement)
- [ ] **ENT-02**: Elevator entity (touch-triggered vertical movement with state machine)
- [ ] **ENT-03**: Laser beam entity (timed on/off with interval control)
- [ ] **ENT-04**: Moving platform entity (Snoopy inherits platform velocity)
- [ ] **ENT-05**: Falling object entity (spawns at top, falls with pattern)
- [ ] **ENT-06**: Moving gate entity (slides to open/close path)
- [ ] **ENT-07**: Static hazard entity (spikes, skulls, pillars)

### Game State

- [ ] **GS-01**: Lives system (start with 3 lives, lose one per death)
- [ ] **GS-02**: Level progression (reach right screen edge completes level)
- [ ] **GS-03**: Instant level reset on death (no fade, hard cut to level start)
- [ ] **GS-04**: Game over on zero lives (return to title screen)
- [ ] **GS-05**: Score tracking and display in top bar
- [ ] **GS-06**: Level name display in top bar (centered, white text)
- [ ] **GS-07**: Lives remaining display in top bar

### Loop-back Feature

- [ ] **LOOP-01**: After level 20 completion, display "WELL DONE" message
- [ ] **LOOP-02**: Game restarts at level 1 with all speeds increased by 10%
- [ ] **LOOP-03**: Speed multiplier applies to player movement, entity movement, and music tempo
- [ ] **LOOP-04**: Loop counter tracks number of completions

### Audio

- [ ] **AUD-01**: Chiptune version of "The Entertainer" plays on continuous loop
- [ ] **AUD-02**: Background music does NOT restart on death (continues from where it left off)
- [ ] **AUD-03**: Jump sound effect (rising "bloop" synthesized tone)
- [ ] **AUD-04**: Walk sound effect (rapid white noise "shh-shh" synced to movement)
- [ ] **AUD-05**: Death sound effect (harsh low-pitch buzz/crunch)
- [ ] **AUD-06**: Handle browser autoplay policy (resume audio on first user interaction)

### Rendering

- [ ] **RND-01**: Canvas renders at 320x200 game resolution
- [ ] **RND-02**: Display canvas upscales to 1024x768 with imageSmoothingEnabled=false
- [ ] **RND-03**: C64 color palette applied (cyan background #70A4B2, green floor #A8E72E)
- [ ] **RND-04**: Top bar UI (black background, 30px height)
- [ ] **RND-05**: Sprite rendering from bitmask arrays (1=white pixel, 0=transparent)
- [ ] **RND-06**: No pixel blurring or smoothing (CSS image-rendering: pixelated)

### Quality of Life

- [ ] **QOL-01**: Pause functionality (spacebar or P key)
- [ ] **QOL-02**: Mute/unmute toggle (M key)
- [ ] **QOL-03**: Volume controls (up/down arrows when paused)
- [ ] **QOL-04**: Fullscreen mode toggle (F key)
- [ ] **QOL-05**: Level transition typing effect (character-by-character title reveal)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Extended Features

- **EXT-01**: Mobile touch controls with on-screen buttons
- **EXT-02**: Level select menu (practice any unlocked level)
- **EXT-03**: High score persistence (localStorage)
- **EXT-04**: Speedrun timer display
- **EXT-05**: CRT scanline visual effect toggle
- **EXT-06**: Original SID music playback option
- **EXT-07**: Difficulty settings (lives, speed multiplier)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Air control during jumps | Would trivialize level design; stiff physics are core to authenticity |
| Save/checkpoint system | Original had instant restarts; maintaining that challenge is intentional |
| New levels beyond 20 | Faithful recreation of original, not expansion |
| Multiplayer or co-op | Single-player game only |
| Level editor | Fixed content is part of the authentic experience |
| Other Peanuts characters | Snoopy only, as in original |
| Monetization features | Personal non-commercial project |
| Smooth movement easing | Modern polish would destroy retro feel |
| Variable jump height | Original had fixed arc; changing breaks level design |
| Tutorial or hints | Original threw you in; part of the experience |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ENG-01 | Phase 1 | Complete |
| ENG-02 | Phase 1 | Complete |
| ENG-03 | Phase 1 | Complete |
| ENG-04 | Phase 1 | Complete |
| RND-01 | Phase 1 | Complete |
| RND-02 | Phase 1 | Complete |
| RND-03 | Phase 1 | Complete |
| RND-04 | Phase 1 | Complete |
| RND-05 | Phase 2 | Complete |
| RND-06 | Phase 1 | Complete |
| PLR-01 | Phase 2 | Complete |
| PLR-02 | Phase 2 | Complete |
| PLR-03 | Phase 2 | Complete |
| PLR-04 | Phase 2 | Complete |
| PLR-05 | Phase 2 | Complete |
| PLR-06 | Phase 2 | Complete |
| COL-01 | Phase 3 | Pending |
| COL-02 | Phase 2 | Complete |
| COL-03 | Phase 3 | Pending |
| COL-04 | Phase 3 | Pending |
| COL-05 | Phase 6 | Pending |
| LVL-01 | Phase 3 | Pending |
| LVL-02 | Phase 3 | Pending |
| LVL-03 | Phase 3 | Pending |
| LVL-04 | Phase 3 | Pending |
| LVL-05 | Phase 3 | Pending |
| LVL-06 | Phase 3 | Pending |
| LVL-07 | Phase 6 | Pending |
| LVL-08 | Phase 6 | Pending |
| LVL-09 | Phase 6 | Pending |
| LVL-10 | Phase 6 | Pending |
| LVL-11 | Phase 6 | Pending |
| LVL-12 | Phase 6 | Pending |
| LVL-13 | Phase 6 | Pending |
| LVL-14 | Phase 7 | Pending |
| LVL-15 | Phase 7 | Pending |
| LVL-16 | Phase 7 | Pending |
| LVL-17 | Phase 7 | Pending |
| LVL-18 | Phase 7 | Pending |
| LVL-19 | Phase 7 | Pending |
| LVL-20 | Phase 4 | Pending |
| ENT-01 | Phase 6 | Pending |
| ENT-02 | Phase 6 | Pending |
| ENT-03 | Phase 6 | Pending |
| ENT-04 | Phase 6 | Pending |
| ENT-05 | Phase 6 | Pending |
| ENT-06 | Phase 6 | Pending |
| ENT-07 | Phase 3 | Pending |
| GS-01 | Phase 4 | Pending |
| GS-02 | Phase 4 | Pending |
| GS-03 | Phase 4 | Pending |
| GS-04 | Phase 4 | Pending |
| GS-05 | Phase 4 | Pending |
| GS-06 | Phase 4 | Pending |
| GS-07 | Phase 4 | Pending |
| LOOP-01 | Phase 7 | Pending |
| LOOP-02 | Phase 7 | Pending |
| LOOP-03 | Phase 7 | Pending |
| LOOP-04 | Phase 7 | Pending |
| AUD-01 | Phase 5 | Complete |
| AUD-02 | Phase 5 | Complete |
| AUD-03 | Phase 5 | Complete |
| AUD-04 | Phase 5 | Complete |
| AUD-05 | Phase 5 | Complete |
| AUD-06 | Phase 5 | Complete |
| QOL-01 | Phase 7 | Pending |
| QOL-02 | Phase 7 | Pending |
| QOL-03 | Phase 7 | Pending |
| QOL-04 | Phase 7 | Pending |
| QOL-05 | Phase 7 | Pending |

**Coverage:**
- v1 requirements: 64 total
- Mapped to phases: 64
- Unmapped: 0

---
*Requirements defined: 2026-01-24*
*Last updated: 2026-01-25 after Phase 5 complete*
