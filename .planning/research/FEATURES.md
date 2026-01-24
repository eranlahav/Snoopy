# Feature Research

**Domain:** Retro platformer game recreation (C64 Snoopy 1984)
**Researched:** 2026-01-24
**Confidence:** MEDIUM (based on domain expertise in retro game recreations; web search unavailable for latest trends)

## Feature Landscape

### Table Stakes (Must Have or It Is Not the Same Game)

Features that define the original experience. Missing these = the recreation fails its core purpose.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Exact 20 level layouts | The levels ARE the game; wrong layouts = wrong game | HIGH | JSON data exists in Game Report |
| Stiff physics (no air control) | Defines the brutal difficulty; air control would break every level | MEDIUM | Fixed jump arcs, no mid-air direction changes |
| Instant death on collision | Core tension mechanic; forgiving collision = different game | LOW | Pixel-perfect or hitbox collision |
| 3 lives system | Original loop structure depends on this | LOW | Game over returns to title |
| Level reset on death | Original had no checkpoints; this is the difficulty | LOW | Restart level, retain music position |
| Level progression (left to right) | Core gameplay loop | LOW | Touch right edge = complete |
| Loop-back after level 20 | Post-game content; skilled players expect this | MEDIUM | Speed increases each loop |
| C64 color palette | Visual authenticity; wrong colors feel cheap | LOW | 16-color palette documented |
| Original sprite proportions | Snoopy's size affects collision difficulty | MEDIUM | 24x21 pixel sprites per docs |
| "The Entertainer" music | Iconic; players remember this tune | MEDIUM | Chiptune recreation, not SID file |
| Level title screens | Transition experience; "LOOK OUT SNOOPY" etc. | LOW | Typewriter effect per original |
| Walking/jumping sound effects | Audio feedback essential for timing | LOW | Procedural synthesis documented |
| Score/lives HUD | Players need feedback on state | LOW | Top bar, original layout |

### Quality-of-Life Improvements (Authentic-Compatible Modernizations)

Features that improve playability without breaking authenticity. The key test: "Would this feel like cheating to a 1984 player, or just like the game running on better hardware?"

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| 60fps smooth rendering | Original was ~50fps PAL/60fps NTSC; smooth feels right | LOW | Modern browsers handle this easily |
| Keyboard input buffering | Reduces missed inputs from modern keyboards | LOW | Original had hardware latency anyway |
| Crisp pixel upscaling | Sharp pixels at 1024x768; original CRT had natural blur | LOW | Use CSS image-rendering: pixelated |
| Full-screen toggle | Modern expectation, doesn't change gameplay | LOW | F11 or button; maintain aspect ratio |
| Pause functionality | Original may have had this; convenient for sharing | LOW | ESC to pause, don't break music |
| Mute toggle | Respect user environment; doesn't affect gameplay | LOW | M key or button |
| Restart level (debug/practice) | For learning specific levels; could be hidden | LOW | R key; doesn't save progress |
| Volume control | "The Entertainer" can get grating; let users adjust | LOW | Slider or +/- keys |

### Anti-Features (Would Hurt the Retro Experience)

Features that seem helpful but would fundamentally damage what makes this recreation authentic.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Air control during jumps | "Modern platformers have it" | Destroys level design; every jump puzzle becomes trivial | Keep original physics; document that stiffness is intentional |
| Checkpoints/saves | "It's too hard" | The difficulty IS the experience; saves remove tension | Allow level select only after first completion (or not at all) |
| Variable jump height | "Hold longer = jump higher" | Breaks jump distance calculations in every level | Fixed jump arc as original |
| Smooth acceleration | "Feels more responsive" | Changes timing on every obstacle; moonwalking is authentic | Instant speed changes as original |
| Health system | "One-hit death is unfair" | Removes the careful, tense gameplay loop | Keep instant death; it's 5 minutes of content with mastery |
| Infinite lives | "Let me practice" | Removes consequence; breaks the loop-back incentive | Offer level select as separate mode if needed |
| Mobile touch controls | "Wider audience" | Cannot replicate precise timing; would need level redesign | Desktop only; this is a nostalgia project |
| New levels | "More content" | Defeats the point of faithful recreation | Complete original 20 first; new content is a different project |
| Achievements/unlockables | "Modern engagement" | Adds meta-game that original didn't have; changes motivation | Optional: track personal best loop count locally |
| Remastered graphics | "HD sprites look better" | Breaks the authentic C64 aesthetic; becomes a different game | Keep original pixel art style; upscale cleanly |
| Modern music | "Better audio" | Loses the nostalgic chiptune feel | Chiptune recreation of "The Entertainer" |
| Leaderboards | "Social features" | Scope creep; requires backend; original was solo experience | Optional: local high score display only |
| Difficulty modes | "Accessibility" | The one difficulty IS the experience | Document difficulty as feature, not bug |
| Tutorials | "New players need guidance" | Original taught through death; tutorials patronize | Level titles serve as hints; "LOOK OUT SNOOPY" |

## Feature Dependencies

```
[Core Game Loop]
    |-- [Player Movement] (walk, jump)
    |       |-- [Input Handling] (keyboard)
    |       |-- [Physics Engine] (gravity, collision)
    |
    |-- [Level System]
    |       |-- [Level Loader] (JSON data)
    |       |-- [Entity System] (spikes, elevators, lasers)
    |       |-- [Level Transitions] (title screens)
    |
    |-- [Lives/Score System]
    |       |-- [HUD Display]
    |       |-- [Death Handling]
    |       |-- [Game Over Flow]
    |
    |-- [Audio System]
            |-- [Music Player] (The Entertainer loop)
            |-- [SFX Engine] (walk, jump, death sounds)
            |-- [Music Continuity] (don't restart on death)

[Loop-Back Feature] --requires--> [All 20 Levels Complete]
[Speed Increase] --requires--> [Loop-Back Feature]
[Invisible Snoopy (Level 19)] --requires--> [Sprite System with visibility toggle]
[Invisible Hazards (Level 13)] --requires--> [Collision without rendering]
```

### Dependency Notes

- **Physics Engine must come before Level System:** Level design assumes specific jump arcs and collision behavior
- **Entity System must support state machines:** Elevators have WAITING/RISING/HOLD/FALLING states
- **Audio System must track position:** Music continues through death/level transitions
- **HUD must update independently:** Score/lives persist across level resets

## MVP Definition

### Launch With (v1.0) - Core Authentic Experience

Minimum for a "complete" recreation that delivers the nostalgia.

- [x] All 20 levels with exact layouts from JSON data
- [x] Stiff physics (no air control, fixed jump arc)
- [x] Instant death collision detection
- [x] 3 lives system with game over
- [x] Level reset on death (retain music position)
- [x] Loop-back after level 20 with speed increase
- [x] C64 color palette (16 colors)
- [x] Original sprite animations (idle, walk, jump, death)
- [x] "The Entertainer" background music (chiptune)
- [x] Sound effects (walk, jump, death)
- [x] Level title screens with typewriter effect
- [x] Score/lives HUD
- [x] 60fps rendering
- [x] Keyboard controls (arrow keys + space)

### Add After Validation (v1.1) - Polish

Features to add once core is working and tested with family.

- [ ] Full-screen toggle (F11)
- [ ] Mute/volume controls
- [ ] Pause functionality (ESC)
- [ ] Crisp pixel scaling at all resolutions

### Future Consideration (v2+) - Optional Enhancements

Features that could be added but are not essential to the core goal.

- [ ] Level select (after completing game once) -- for showing specific levels to others
- [ ] Personal best tracking (highest loop reached) -- local storage only
- [ ] CRT scanline filter (optional visual effect)
- [ ] Speed run timer display

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| 20 level layouts | HIGH | HIGH | P1 |
| Stiff physics | HIGH | MEDIUM | P1 |
| Instant death | HIGH | LOW | P1 |
| Lives system | HIGH | LOW | P1 |
| Loop-back | HIGH | MEDIUM | P1 |
| C64 palette | MEDIUM | LOW | P1 |
| Original sprites | HIGH | MEDIUM | P1 |
| Music (The Entertainer) | HIGH | MEDIUM | P1 |
| Sound effects | MEDIUM | LOW | P1 |
| Level titles | MEDIUM | LOW | P1 |
| HUD | MEDIUM | LOW | P1 |
| Full-screen | LOW | LOW | P2 |
| Mute toggle | LOW | LOW | P2 |
| Pause | LOW | LOW | P2 |
| Level select | LOW | MEDIUM | P3 |
| High score | LOW | LOW | P3 |
| CRT filter | LOW | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch (core authentic experience)
- P2: Should have, add when possible (quality of life)
- P3: Nice to have, future consideration (enhancements)

## Competitor Feature Analysis: Successful Retro Recreations

What makes retro game recreations succeed vs. feel cheap? Analysis based on domain knowledge of successful web-based retro games.

| Aspect | Cheap/Failed Recreations | Successful Recreations | Our Approach |
|--------|--------------------------|------------------------|--------------|
| Physics | "Close enough" approximations | Frame-accurate original physics | Use exact constants from Game Report (GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2) |
| Visuals | HD remasters, smoothed pixels | Clean upscaled originals, authentic palette | C64 palette, crisp pixels, no anti-aliasing |
| Audio | MIDI versions, modern synth | Authentic chip sound recreation | Procedural chiptune, documented frequencies |
| Controls | Modernized "improvements" | Original feel, maybe better input latency | Stiff controls, instant direction changes |
| Content | Added "improvements" | Faithful to original | Exactly 20 levels, no additions |
| Difficulty | Nerfed for "accessibility" | Preserved original challenge | Keep brutal difficulty; it's the point |
| Performance | Laggy or inconsistent | Smooth 60fps | Modern browser optimization |
| Presentation | Cluttered UI, ads | Clean, focused on game | Minimal HUD, no distractions |

### Lessons from Retro Recreation Failures

**Common mistakes that make recreations feel "off":**

1. **Physics approximation:** "It jumps and falls, close enough" - but timing is everything in platformers
2. **Visual reinterpretation:** "We made it prettier" - but original aesthetic was intentional
3. **Difficulty reduction:** "We made it accessible" - but the difficulty was the design
4. **Feature additions:** "We added modern conveniences" - but simplicity was the experience
5. **Audio replacement:** "We couldn't get the original" - but the sound is half the nostalgia

**What successful recreations do:**

1. **Treat original as canon:** Every detail matters, even "bugs" that became features
2. **Document deviations:** If something must change, explain why
3. **Test with original players:** Does it "feel" right to someone who remembers?
4. **Prioritize feel over features:** Better to nail 5 things than approximate 20

## Special Level Features (Requiring Specific Implementation)

The original game has several levels with unique mechanics that must be specifically implemented:

| Level | Name | Unique Feature | Implementation Notes |
|-------|------|----------------|---------------------|
| 7 | "UP YOU GO SNOOPY" | Elevator platform | State machine: WAITING > RISING > HOLD > FALLING |
| 8 | "YOU CAN DO IT" | Moving platforms | Snoopy inherits platform velocity |
| 9, 10 | "LASERS" / "MORE LASERS" | Timed laser beams | Toggle on/off with timer; visual + collision sync |
| 11 | "IT'S EASY" | Moving gate blocks | Vertical/horizontal movement patterns |
| 12 | "GOOD DOG SNOOPY" | Falling debris | Fixed X-coordinates, timed gaps |
| 13 | "IT'S INVISIBLE" | Invisible hazards | Collision without rendering |
| 17 | "FIGURE IT" | Puzzle mechanics | Platform responds to specific input |
| 19 | "WHERE IS SNOOPY?" | Invisible Snoopy | Player sprite visibility = false |
| 20 | "AT NIGHT" | Dark palette | Background color change, contrast hazards |

## Sources

- Original Game Report (local): `/Users/i306072/Documents/GitHub/Snnopy/Game Report.md`
- Assets documentation (local): `/Users/i306072/Documents/GitHub/Snnopy/Assets.md`
- Historical review (local): `/Users/i306072/Documents/GitHub/Snnopy/Snoopy - Review.md`
- Project definition (local): `/Users/i306072/Documents/GitHub/Snnopy/.planning/PROJECT.md`
- Domain expertise in retro game design principles and recreation best practices

**Note:** Web search was unavailable during research. Recommendations based on domain knowledge about retro game recreation patterns. Confidence is MEDIUM; key claims about physics and authenticity derive from the detailed Game Report documentation which appears comprehensive.

---
*Feature research for: C64 Snoopy 1984 recreation*
*Researched: 2026-01-24*
