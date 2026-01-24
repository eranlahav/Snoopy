# Project Research Summary

**Project:** Snoopy C64 Platformer Recreation
**Domain:** HTML5 Retro Platformer Game (1984 C64 Faithful Recreation)
**Researched:** 2026-01-24
**Confidence:** HIGH

## Executive Summary

This project recreates a 1984 Commodore 64 platformer with 20 levels, brutal difficulty, and authentic 8-bit aesthetics. Research indicates that **vanilla TypeScript with HTML5 Canvas** is the optimal approach, NOT a game framework. Modern frameworks like Phaser and PixiJS add unnecessary complexity and actively fight against the rigid, deterministic physics that define the original's gameplay feel. The project's narrow scope (fixed-resolution single-screen platformer), detailed specifications (exact physics constants, level data, sprite bitmasks), and authenticity requirements make framework overhead a liability rather than an asset.

The core technical challenge is not general game development, but **faithful recreation** - pixel-perfect rendering without blur, fixed timestep physics matching the original's "stiff" controls, and chiptune audio synthesis. Standard web APIs (Canvas 2D, Web Audio API, requestAnimationFrame) provide all necessary capabilities. Total production dependencies: 1 (jsfxr for retro sound effects). Bundle size estimate: <50KB including assets.

Critical risks center on authenticity vs. modernization tension. The most dangerous pitfall is unconsciously applying modern game development polish (smooth movement, air control, easing functions) that destroys the retro feel. Success requires **actively resisting improvements** that would make the game more playable but less authentic. The target audience (family members who remember the original) expects the exact experience, brutal difficulty included. Attempting to "fix" the game's intentional harshness defeats the entire purpose of the recreation.

## Key Findings

### Recommended Stack

Vanilla approach wins decisively over frameworks for this project. Phaser 3's 1MB bundle size and physics systems designed for smooth modern gameplay are fundamentally misaligned with C64-style instant-response controls and fixed jump arcs. PixiJS's WebGL rendering optimizes for thousands of sprites when this game renders ~10 objects at 320x200 resolution. For a project with exact physics constants already documented (GRAVITY=0.8, JUMP_FORCE=-10), implementing 20 lines of custom AABB collision beats adopting an entire framework philosophy.

**Core technologies:**
- **TypeScript 5.x**: Type safety catches physics bugs at compile time; 80s-era game constants benefit from strict typing (prevents accidental float mutations); better IDE support for complex level data structures
- **HTML5 Canvas 2D**: Direct pixel manipulation required for C64 palette fidelity; `imageSmoothingEnabled: false` essential for crisp upscaling without blur; no WebGL needed for 320x200 source resolution
- **Web Audio API**: Built-in oscillators for chiptune synthesis; OscillatorNode natively supports square/triangle waves for 8-bit sounds; no library overhead needed
- **Vite 7.x**: Sub-second hot reload during development; handles TypeScript compilation automatically; 10-100x faster than webpack; zero-config for simple projects

**Supporting libraries:**
- **jsfxr (7KB)**: Retro sound effect generation with presets (`jump`, `hitHurt`, `pickupCoin`); lighter than full audio libraries; exports from sfxr.me browser tool

**What NOT to use:**
- Phaser 3: Physics systems wrong for C64-style controls; 1MB bundle for 20KB project
- PixiJS: WebGL overhead for <20 sprites; no pixel-perfect collision helpers
- Howler.js: 25KB library for what jsfxr and Web Audio API handle natively
- React/Vue for UI: DOM manipulation adds latency; Canvas text rendering is simpler

### Expected Features

The research reveals a stark divide between **table stakes** (must-have for authenticity) and **anti-features** (would damage the retro experience despite seeming helpful).

**Must have (table stakes):**
- Exact 20 level layouts (the levels ARE the game; wrong layouts = wrong game)
- Stiff physics with no air control (defines brutal difficulty; air control would trivialize every jump puzzle)
- Instant death on collision (core tension mechanic; forgiving collision = different game)
- 3 lives system with game over (original loop structure depends on this)
- Loop-back after level 20 with speed increase (post-game content skilled players expect)
- C64 color palette (16 colors; wrong colors feel cheap)
- Original sprite proportions (Snoopy's 24x21px size affects collision difficulty)
- "The Entertainer" music (iconic; players remember this tune)
- Level title screens with typewriter effect ("LOOK OUT SNOOPY" etc.)

**Should have (quality-of-life):**
- 60fps smooth rendering (original was ~50fps PAL; modern smoothness feels right)
- Keyboard input buffering (reduces missed inputs from modern keyboards)
- Crisp pixel upscaling (sharp pixels at 1024x768; original CRT had natural blur)
- Full-screen toggle, pause functionality, mute toggle (modern conveniences that don't affect gameplay)

**Anti-features (defer indefinitely):**
- Air control during jumps: Destroys level design; every jump puzzle becomes trivial
- Checkpoints/saves: The difficulty IS the experience; saves remove tension
- Variable jump height: Breaks jump distance calculations in every level
- Health system: Removes careful, tense gameplay loop
- Mobile touch controls: Cannot replicate precise timing; would need level redesign
- New levels: Defeats the point of faithful recreation
- Tutorials: Original taught through death; tutorials patronize

**Special level mechanics requiring specific implementation:**
- Level 7: Elevator platform with state machine (WAITING > RISING > HOLD > FALLING)
- Levels 9-10: Timed laser beams (toggle on/off with timer; visual + collision sync)
- Level 13: Invisible hazards (collision without rendering)
- Level 19: Invisible Snoopy (player sprite visibility = false)
- Level 20: Dark palette (background color change, contrast hazards)

### Architecture Approach

Standard HTML5 game architecture with **layered rendering** and **fixed timestep game loop**. The key insight is separating concerns by update frequency: static background (redrawn on level change only), game layer (redrawn every frame), UI overlay (redrawn on score/lives change). This matches how C64 hardware worked (separate sprite and background layers) and provides natural performance optimization.

**Major components:**
1. **Game Loop (fixed timestep)** — 60Hz physics updates with requestAnimationFrame; accumulator pattern ensures deterministic gameplay across different hardware; critical for matching original feel
2. **Player State Machine** — Discrete states (IDLE, WALK, JUMP, FALL, DEAD) with explicit transitions; prevents invalid combinations like "jumping while dead"; enforces "no air control" rule
3. **Entity Factory** — Level JSON defines entity types; factory creates instances with appropriate behavior classes; levels editable without code changes
4. **Physics System** — Gravity, velocity integration at fixed timestep; uses exact constants from Game Report (GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2)
5. **Collision System** — AABB for broad phase, pixel-perfect bitmask collision for narrow phase; all logic in game coordinates (320x200), never screen coordinates
6. **Level Manager** — Loads JSON data, instantiates entities via factory, tracks progression and loop-back
7. **Canvas Renderer** — Draws to 320x200 offscreen canvas, upscales to display with `imageSmoothingEnabled: false`; maintains C64 palette exactly
8. **Audio Manager** — Web Audio API for music continuity through death/level transitions; procedural chiptune synthesis

**Key patterns:**
- **Fixed timestep game loop**: Updates at 16.67ms intervals (60Hz) regardless of render framerate; prevents physics variation between devices
- **Player state machine**: Clear behavior boundaries prevent bugs; easy to enforce "no air control" rule
- **Layered canvas**: Background, game, UI on separate canvases; reduces redraw overhead
- **Entity factory from level data**: JSON-driven level creation; separation of data and logic

**Anti-patterns to avoid:**
- Frame-rate dependent physics (using deltaTime directly)
- Mixing render and update logic (changing state during render)
- Global mutable state (hard to debug, breaks pause/resume)
- Event-based input handling (introduces lag; must poll state instead)
- Loading assets in game loop (causes frame drops)

### Critical Pitfalls

Research identified 8 critical pitfalls that would destroy authenticity if not prevented from Phase 1:

1. **Blurry pixel art from canvas interpolation** — Both canvas `imageSmoothingEnabled` and CSS `image-rendering` default to smooth; BOTH must be set to pixelated or sprites appear soft and fuzzy; detected by visual comparison with reference C64 screenshots

2. **Non-integer scaling causes uneven pixels** — Scaling 320x200 to 1024x768 (3.2x) makes some pixels larger than others, creating "wobbling" during movement; must use integer multiples ONLY (3x = 960x600, then letterbox); detected by pixels appearing inconsistent during character movement

3. **Variable timestep physics breaks retro feel** — Using `deltaTime` directly makes jump heights vary by frame; must use fixed timestep accumulator (60Hz) like original C64; detected by physics feeling "floaty" or varying on different monitors (60Hz vs 144Hz)

4. **Modern easing/smoothing destroys authenticity** — `lerp()`, smooth camera, acceleration curves all make the game feel "polished" rather than authentic; must actively resist these habits; detected by movement feeling "satisfying" rather than "stiff"

5. **Audio autoplay policy causes silent start** — AudioContext starts "suspended" in modern browsers; must resume on user gesture; detected by game loading silently on fresh tab

6. **Input lag from event-based key handling** — Using `keydown` events directly introduces browser latency; must poll key state in game loop; detected by controls feeling sluggish

7. **Pixel-perfect collision breaks at scale** — Mixing scaled and unscaled coordinate systems causes clipping through platforms; ALL game logic must use original resolution (320x200), convert only for rendering; detected by collision working at 1x but failing at 3x

8. **Canvas redraw every frame causes performance issues** — Redrawing entire tilemap when only sprites changed causes frame drops on lower-end devices; must use layered canvases with dirty tracking; detected by frame drops during scrolling

## Implications for Roadmap

Based on research, the recommended phase structure prioritizes **getting the feel right early** before implementing content. The authenticity requirements mean physics and rendering must be perfect from the start, or all subsequent work builds on a flawed foundation.

### Phase 1: Core Engine + Pixel-Perfect Rendering
**Rationale:** Authenticity depends on rendering and physics feel. These must be established before any content implementation. Retrofitting pixel-perfect rendering or fixed timestep physics after building 20 levels is expensive and risky.

**Delivers:**
- Canvas setup with integer scaling (3x native resolution)
- Pixel-perfect rendering (imageSmoothingEnabled + CSS)
- Fixed timestep game loop (60Hz physics, variable render)
- Input polling system (not event-based)
- C64 color palette constants
- Coordinate system (all logic in 320x200 game space)

**Addresses features:**
- 60fps smooth rendering
- Crisp pixel upscaling
- C64 color palette

**Avoids pitfalls:**
- Blurry pixel art from canvas interpolation (Pitfall #1)
- Non-integer scaling causes uneven pixels (Pitfall #2)
- Variable timestep physics (Pitfall #3)
- Pixel-perfect collision breaks at scale (Pitfall #7)
- Canvas redraw performance (Pitfall #8)

**Research flag:** No additional research needed - standard patterns from MDN and Gaffer on Games apply directly.

---

### Phase 2: Player Physics + Stiff Controls
**Rationale:** The "feel" of the game is the product. Nailing stiff physics with no air control is more important than implementing all levels. Family testing feedback on physics is critical before building content.

**Delivers:**
- Player entity with state machine (IDLE/WALK/JUMP/FALL/DEAD)
- Physics system with exact constants (GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2)
- NO air control (state machine enforces this)
- Floor collision and ground detection
- Sprite rendering from bitmask data
- Test level for physics verification

**Addresses features:**
- Stiff physics (no air control)
- Original sprite proportions (24x21px Snoopy)

**Avoids pitfalls:**
- Modern easing/smoothing destroys authenticity (Pitfall #4)
- Input lag from event-based handling (Pitfall #6)

**Research flag:** No additional research needed - physics constants provided in Game Report.

---

### Phase 3: Level System + Static Hazards
**Rationale:** With physics proven, implement the data-driven level system. Start with simple collision (static spikes) before complex entities (moving platforms, timed lasers).

**Delivers:**
- Level data structure (JSON parsing)
- Floor generation from layout arrays
- Level Manager (load level, track progression)
- Entity factory pattern
- Static hazards (spikes, pillars, pits)
- Hazard collision detection (AABB + pixel-perfect)
- Levels 1-5 playable

**Addresses features:**
- Exact 20 level layouts (first 5 as proof-of-concept)
- Instant death on collision
- Level progression (left to right)

**Avoids pitfalls:**
- None specifically, but validates collision system established in Phase 1

**Research flag:** No additional research needed - level data exists in Game Report.

---

### Phase 4: Lives System + Game State
**Rationale:** Complete the core game loop before implementing complex entities. Players need to understand win/loss conditions before testing advanced mechanics.

**Delivers:**
- Game state manager (title, playing, paused, game over)
- Lives system (3 lives, game over flow)
- Score/lives HUD
- Death sequence (flash, reset, continue music)
- Level transitions with title screens ("LOOK OUT SNOOPY")
- Typewriter effect for level names

**Addresses features:**
- 3 lives system
- Level reset on death
- Score/lives HUD
- Level title screens

**Avoids pitfalls:**
- None specific, but establishes UI layer for next phases

**Research flag:** No additional research needed - standard game state patterns.

---

### Phase 5: Audio System
**Rationale:** Can be developed in parallel with Phases 3-4. Audio is important for authenticity but doesn't block level implementation. Requires user interaction for autoplay policy.

**Delivers:**
- AudioManager setup (Web Audio API)
- Sound effects (jump, walk, death) via jsfxr
- Background music ("The Entertainer" loop)
- Audio state sync (music continues through death, stops on pause)
- User gesture handling for autoplay policy

**Addresses features:**
- "The Entertainer" music
- Walking/jumping sound effects

**Avoids pitfalls:**
- Audio autoplay policy causes silent start (Pitfall #5)

**Research flag:** No additional research needed - Web Audio API well-documented on MDN.

---

### Phase 6: Complex Entities (Moving, Timed, Interactive)
**Rationale:** With core systems proven, implement specialized entity types. Each type builds on entity factory pattern established in Phase 3.

**Delivers:**
- Moving hazards (ping-pong movement pattern)
- Interactive platforms (elevator with state machine)
- Timed hazards (laser with on/off cycle)
- Entity state machines for animated behaviors
- Levels 6-15 playable

**Addresses features:**
- Special level features (elevator, lasers, moving platforms)

**Avoids pitfalls:**
- None specific, but validates entity factory extensibility

**Research flag:** No additional research needed - entity patterns documented in ARCHITECTURE.md.

---

### Phase 7: Special Level Effects + All 20 Levels
**Rationale:** Final content pass implements unique one-off mechanics. Loop-back system proves full game completion.

**Delivers:**
- All 20 levels complete
- Loop-back system (speed increase after level 20)
- Invisible hazards (Level 13)
- Invisible player (Level 19)
- Night mode palette (Level 20)
- Falling debris (Level 12)

**Addresses features:**
- Loop-back after level 20
- Special level mechanics

**Avoids pitfalls:**
- None specific; this is content completion

**Research flag:** No additional research needed - special effects documented in Game Report.

---

### Phase 8: Polish + Quality-of-Life
**Rationale:** With core game complete and family-tested, add conveniences that don't affect authenticity.

**Delivers:**
- Full-screen toggle (F11 or button)
- Pause functionality (ESC)
- Mute/volume controls (M key or slider)
- Performance optimization (canvas layering if needed)
- Cross-browser testing

**Addresses features:**
- Full-screen toggle
- Pause functionality
- Mute toggle
- Volume control

**Avoids pitfalls:**
- Validates performance across devices (canvas optimization from Phase 1)

**Research flag:** No additional research needed - standard browser APIs.

---

### Phase Ordering Rationale

**Why this order:**
1. **Rendering first** — Authenticity is visual; blurry pixels destroy the entire experience
2. **Physics second** — The "feel" is the product; levels are irrelevant if physics feels wrong
3. **Content third** — Data-driven levels are easy once systems are proven
4. **Audio parallel** — Can develop alongside levels; doesn't block progress
5. **Special effects last** — One-off mechanics are risky to build early; standard patterns first

**Dependency chain:**
- Rendering → Physics → Collision → Levels → Entities → Special Effects
- Audio can branch from Core Engine (parallel development)
- Polish waits for family testing feedback

**How this avoids pitfalls:**
- Phase 1 establishes all rendering/scaling correctness before content
- Phase 2 validates physics feel before building 20 levels on wrong foundation
- Each phase has clear "done" criteria with visual/playable verification

### Research Flags

**Phases with standard patterns (skip `/gsd:research-phase`):**
- **Phase 1:** Pixel-perfect rendering — MDN documentation complete
- **Phase 2:** Player physics — Constants provided in Game Report
- **Phase 3:** Level system — JSON data structure well-defined
- **Phase 4:** Game state — Standard FSM pattern
- **Phase 5:** Audio system — Web Audio API well-documented
- **Phase 6:** Entity systems — Patterns established in Phase 3
- **Phase 7:** Content completion — Game Report provides all data
- **Phase 8:** Polish — Browser APIs well-documented

**Phases with niche considerations (consider research if issues arise):**
- None — The project's narrow scope and detailed specifications mean all patterns are well-understood. The Game Report provides exact physics constants, level data, and sprite bitmasks.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All technologies verified via official documentation; TypeScript 5.x, Vite 7.x, jsfxr confirmed via GitHub/npm; Web APIs baseline since 2017 |
| Features | MEDIUM | Based on domain expertise in retro game recreations; no web search available for latest trends; features derived from Game Report documentation which is comprehensive |
| Architecture | HIGH | Standard patterns from MDN Game Development docs, Gaffer on Games, Game Programming Patterns book; fixed timestep, state machines, entity factories are proven |
| Pitfalls | HIGH | All pitfalls documented in MDN, web.dev, and authoritative game development sources; specific to retro recreation domain |

**Overall confidence:** HIGH

Research is based on official documentation (MDN, TypeScript, Vite) and authoritative game development sources (Gaffer on Games for fixed timestep, Game Programming Patterns for state machines). The Game Report provides exact specifications that reduce uncertainty. The only MEDIUM confidence area is feature prioritization, where domain expertise substitutes for unavailable web search.

### Gaps to Address

**Minimal gaps remain due to detailed Game Report:**

- **Music recreation fidelity**: Game Report documents "The Entertainer" was the background music but doesn't provide the exact SID chip note sequence. **Resolution:** Use BeepBox to recreate by ear, or find existing chiptune version. Not a blocking issue - any chiptune version will satisfy nostalgia requirement.

- **Sprite animation timing**: Game Report provides bitmask data for sprite frames but not the exact frame timing (walk cycle speed, death animation duration). **Resolution:** Reference video of original gameplay, or iterate based on family testing feedback. Not blocking - animation timing is a polish item.

- **Original difficulty tuning**: Physics constants are documented, but whether the original had any "hidden" adjustments (coyote time, jump buffering) is unknown. **Resolution:** Implement strict physics first, add subtle assists only if family testing shows the recreation is *harder* than remembered (unlikely - nostalgia often amplifies difficulty).

**No validation needed for:**
- Stack choices (TypeScript + Canvas 2D + Web Audio is proven for this domain)
- Architecture patterns (fixed timestep, state machines, entity factories are standard)
- Rendering approach (pixel-perfect upscaling is well-documented)
- Phase ordering (dependency chain is clear from research)

## Sources

### Primary (HIGH confidence)
- **MDN: Anatomy of a Web Game** — https://developer.mozilla.org/en-US/docs/Games/Anatomy (game loop architecture, fixed timestep)
- **MDN: Canvas API** — https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API (imageSmoothingEnabled, pixel-perfect rendering)
- **MDN: Web Audio API** — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API (OscillatorNode, chiptune synthesis)
- **MDN: 2D Collision Detection** — https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection (AABB, pixel-perfect patterns)
- **Gaffer on Games: Fix Your Timestep** — https://gafferongames.com/post/fix_your_timestep/ (accumulator pattern for deterministic physics)
- **web.dev: Canvas Performance** — https://web.dev/articles/canvas-performance (layered canvas optimization)
- **TypeScript 5.x** — https://www.typescriptlang.org/ (version confirmed)
- **Vite 7.x** — https://vite.dev/ (version 7.3.1 confirmed)
- **jsfxr** — https://github.com/chr15m/jsfxr (retro sound effect library)
- **Phaser v3.90.0** — https://github.com/photonstorm/phaser (evaluated, not recommended)
- **PixiJS v8.15.0** — https://pixijs.com/ (evaluated, not recommended)

### Secondary (MEDIUM confidence)
- **Game Programming Patterns** — https://gameprogrammingpatterns.com/ (state machine, component patterns)
- **Aseprite** — https://www.aseprite.org/ (pixel art tool)
- **BeepBox** — https://www.beepbox.co/ (chiptune music creator)
- **sfxr.me** — https://sfxr.me/ (sound effect generator)

### Project Documentation (HIGH confidence for features)
- **Game Report** — `/Users/i306072/Documents/GitHub/Snnopy/Game Report.md` (detailed level data, physics constants, sprite bitmasks)
- **Assets Documentation** — `/Users/i306072/Documents/GitHub/Snnopy/Assets.md`
- **Historical Review** — `/Users/i306072/Documents/GitHub/Snnopy/Snoopy - Review.md`
- **Project Definition** — `/Users/i306072/Documents/GitHub/Snnopy/.planning/PROJECT.md`

---
*Research completed: 2026-01-24*
*Ready for roadmap: yes*
