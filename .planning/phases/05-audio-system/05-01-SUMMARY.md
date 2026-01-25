---
phase: 05-audio-system
plan: 01
subsystem: audio
tags: [web-audio-api, synthesizer, sound-effects, singleton]

# Dependency graph
requires:
  - phase: 02-player-physics
    provides: Player entity with jump(), die(), updateAnimation()
  - phase: 04-game-state
    provides: Game loop and death handling
provides:
  - AudioManager singleton with lazy initialization
  - playJumpSound (triangle wave sweep)
  - playWalkSound (white noise burst)
  - playDeathSound (square wave + noise)
  - AUDIO constants for sound parameters
affects: [06-level-content, 07-polish]

# Tech tracking
tech-stack:
  added: [Web Audio API]
  patterns: [singleton-lazy-init, synthesized-sound-effects]

key-files:
  created:
    - src/audio/AudioManager.ts
    - src/audio/SoundEffects.ts
  modified:
    - src/constants.ts
    - src/main.ts
    - src/entities/Player.ts

key-decisions:
  - "Lazy initialization for browser autoplay compliance"
  - "Pre-generated noise buffer reused for all walk sounds"
  - "Walk sound triggers on animation frame change (not every frame)"

patterns-established:
  - "AudioManager.getInstance() pattern for audio access"
  - "Check isReady before playing sounds (graceful degradation)"
  - "Sound parameters in AUDIO constants for easy tuning"

# Metrics
duration: 4min
completed: 2026-01-25
---

# Phase 5 Plan 01: Core Audio System Summary

**Web Audio API singleton with synthesized C64-style sounds: triangle wave jump bloop, white noise footsteps, square wave + noise death crunch**

## Performance

- **Duration:** 4 min
- **Started:** 2026-01-25T10:20:00Z
- **Completed:** 2026-01-25T10:24:00Z
- **Tasks:** 2
- **Files modified:** 5

## Accomplishments

- AudioManager singleton with lazy initialization for browser autoplay compliance
- Three synthesized sound effects matching C64 audio signature
- Audio wired to all game events (jump, walk, death)
- First user interaction (keydown or click) enables audio system

## Task Commits

Each task was committed atomically:

1. **Task 1: AudioManager singleton + SoundEffects module** - `02f8e23` (feat)
2. **Task 2: Wire audio to game events** - `4981ce9` (feat)

## Files Created/Modified

- `src/audio/AudioManager.ts` - Singleton managing AudioContext, master gain, noise buffer
- `src/audio/SoundEffects.ts` - playJumpSound, playWalkSound, playDeathSound functions
- `src/constants.ts` - Added AUDIO constants (frequencies, durations, volumes)
- `src/main.ts` - Audio init on first interaction, death sound in triggerDeath()
- `src/entities/Player.ts` - Jump sound in jump(), walk sound on frame change

## Decisions Made

- **Lazy initialization:** AudioContext created on first user interaction to comply with browser autoplay policies
- **Pre-generated noise buffer:** Single 0.05s noise buffer reused for all walk sounds (efficient)
- **Walk sound trigger:** Plays on animation frame change, not continuously (matches visual rhythm)
- **Triangle wave for jump:** Rising 400Hz->800Hz sweep gives retro "bloop" feel
- **Square wave + noise for death:** Combined buzz and crunch texture for harsh death sound

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Audio foundation complete with all three core sounds
- Ready for Phase 5 Plan 02 (music system) if planned
- Ready for Phase 6 (level content) or Phase 7 (polish)

---
*Phase: 05-audio-system*
*Completed: 2026-01-25*
