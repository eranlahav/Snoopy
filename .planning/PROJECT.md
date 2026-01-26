# Snoopy C64 Game Recreation

## What This Is

A faithful web-based recreation of the 1984 Commodore 64 platformer "Snoopy" - a challenging 20-level side-scrolling game where Snoopy must navigate from left to right avoiding hazards. This is a personal nostalgia project to relive childhood memories and share the experience with family and friends through a modern web browser.

## Core Value

Authentic recreation of the original C64 game experience - same visuals, same physics, same level designs - but running smoothly at modern resolutions so it can be enjoyed today.

## Requirements

### Validated (v1.0 Shipped)

All v1.0 requirements have been implemented and validated. See archived requirements at `.planning/milestones/v1.0-REQUIREMENTS.md`.

**Summary of v1.0 delivered:**
- ✅ Core engine with fixed 60fps timestep and dual-canvas rendering
- ✅ Player character with authentic physics (GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2)
- ✅ All 20 original levels with data-driven JSON definitions
- ✅ Complete entity system (moving spikes, elevators, lasers, platforms, gates)
- ✅ Game state management (lives, score, level transitions, game over)
- ✅ Audio system (The Entertainer chiptune, jump/walk/death SFX)
- ✅ Special effects (invisible hazards, hidden player, dark mode)
- ✅ Loop-back system (10% speed increase per completion)
- ✅ QoL features (pause, mute, fullscreen)

### Active

(None — v1.0 complete, v2 not yet planned)

### Out of Scope

- Mobile touch controls — Desktop keyboard only for authentic feel
- New levels beyond the original 20 — Keep it faithful to the C64 version
- Save/checkpoint system — Original had instant restarts, maintain that challenge
- Air control during jumps — Original physics were stiff and unforgiving
- Additional Peanuts characters — Snoopy only, as in the original
- Commercialization or monetization — Personal project only
- Original SID music file conversion — Use modern chiptune recreation instead
- Level editor or user-generated content — Fixed 20-level experience

## Context

**Original Game Background:**
- Released in 1984 for Commodore 64
- Created by one programmer (likely unlicensed use of Snoopy character)
- Known for brutally difficult gameplay with no mid-air jump control
- Features progression through 20 distinct levels with unique hazards
- Loops infinitely with increasing speed after completion

**Technical Documentation Available:**
- Detailed Game Report with level-by-level specifications
- Original sprite bitmask data for programmatic generation
- Physics constants and pseudo-code from original
- JSON level data structures for all levels
- Entity behavior logic (moving spikes, elevators, lasers)
- Audio frequency maps for procedural sound generation
- Original C64 disk image (Snoopy-PD.d64) for reference
- SID music file (Snoopy.sid) for "The Entertainer"
- Screenshots from original game

**User Context:**
- Played this game as a child on C64
- Wants to share the experience with own children
- Plans to host on personal website
- Values authenticity over modernization (same look, same feel)
- Wants smooth performance but original aesthetics

## Constraints

- **Platform**: Web browser (HTML5/Canvas/JavaScript) — Must work without installation
- **Visual Fidelity**: Original C64 16-color palette and sprite style — No artistic reinterpretation
- **Resolution**: 1024x768 display resolution — Modern screens, but maintain aspect ratio
- **Animation**: Original sprite frames only — Don't invent new animations
- **Physics**: Authentic C64 physics behavior — Stiff controls, fixed jump arcs
- **Copyright**: Non-commercial personal project — No selling or monetization
- **Music**: Cannot use original SID file directly — Create chiptune recreation
- **Compatibility**: Modern browsers only — Chrome, Firefox, Safari, Edge

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Web platform over desktop app | Easy to share, works everywhere, no installation needed | ✅ Validated |
| 3x integer scaling (960x600) | Pixel-perfect rendering without blur | ✅ Validated |
| Dual-canvas architecture | Native 320x200 game logic, upscaled display | ✅ Validated |
| Keep original physics | The challenge and "feel" comes from stiff controls | ✅ Validated |
| lockedVelocityX for jumps | Committed trajectory, no air control | ✅ Validated |
| Per-note oscillators | Reliable WebAudio playback without drift | ✅ Validated |
| Lazy AudioContext init | Browser autoplay policy compliance | ✅ Validated |
| Speed multiplier system | 10% increase per loop maintains C64 behavior | ✅ Validated |

---
*Last updated: 2026-01-26 after v1.0 milestone completion*
