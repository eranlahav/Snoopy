# Snoopy C64 Game Recreation

## What This Is

A faithful web-based recreation of the 1984 Commodore 64 platformer "Snoopy" - a challenging 20-level side-scrolling game where Snoopy must navigate from left to right avoiding hazards. This is a personal nostalgia project to relive childhood memories and share the experience with family and friends through a modern web browser.

## Core Value

Authentic recreation of the original C64 game experience - same visuals, same physics, same level designs - but running smoothly at modern resolutions so it can be enjoyed today.

## Current Milestone: v3.0 Extended Visual Accuracy

**Goal:** Achieve frame-accurate visual fidelity based on video analysis of original C64 gameplay - adding blue border, color-cycling title, and correcting stage mechanics discovered from gameplay footage.

**Target features:**
- Blue border frame (authentic C64 display)
- Enhanced title screen with color cycling and demo walk
- Stage mechanic corrections (stages 4-6) from video analysis
- UI header with copyright and game status

## Current State

**Version:** v2.0 Visual Parity (shipped 2026-01-27)

The game is feature-complete with pixel-perfect visual alignment to the original C64 game.

**Current codebase:**
- 35 TypeScript files
- 4,745 lines of code
- All 20 original levels implemented
- Visual parity verified against 8 original C64 screenshots

## Requirements

### Validated

**v1.0 MVP (shipped 2026-01-26):**
- ✓ Core engine with fixed 60fps timestep and dual-canvas rendering
- ✓ Player character with authentic physics (GRAVITY=0.8, JUMP_FORCE=-10, WALK_SPEED=2)
- ✓ All 20 original levels with data-driven JSON definitions
- ✓ Complete entity system (moving spikes, elevators, lasers, platforms, gates)
- ✓ Game state management (lives, score, level transitions, game over)
- ✓ Audio system (The Entertainer chiptune, jump/walk/death SFX)
- ✓ Special effects (invisible hazards, hidden player, dark mode)
- ✓ Loop-back system (10% speed increase per completion)
- ✓ QoL features (pause, mute, fullscreen)

**v2.0 Visual Parity (shipped 2026-01-27):**
- ✓ PNG sprite system with pixel-perfect 25% scaling (135x255 → 34x64)
- ✓ Authentic title screen with pixel art logo and animated Snoopy sprite
- ✓ C64-accurate color palette (light gray background, green floor, blue water)
- ✓ Black hazards with correct details (skulls with white eyes, triangle spikes)
- ✓ Blue water rendering in pit areas with proper z-ordering
- ✓ Brown wooden fences at screen edges
- ✓ Level layout alignment verified against original screenshots
- ✓ HUD matching original positioning

See archived requirements:
- `.planning/milestones/v1.0-REQUIREMENTS.md`
- `.planning/milestones/v2.0-REQUIREMENTS.md`

### Active

**v3.0 Extended Visual Accuracy (in progress):**
- [ ] Blue border frame (24px C64-style border around game area)
- [ ] Title screen color cycling ("SNOOPY" letters rainbow animation)
- [ ] Title screen demo walk (Snoopy auto-walks during title)
- [ ] UI header text (copyright line and lives/level display)
- [ ] Stage 4 correction: Static hanging blue bars (not falling lasers)
- [ ] Stage 5 correction: Falling skulls spawning continuously (not static)
- [ ] Stage 6 correction: Red water (lava) with dual moving platforms
- [ ] Coordinate system update for border offset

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
- Created by C. Kramer, published by Radarsoft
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
- Screenshots from original game (Screenshots/ folder with 8 gameplay + 5 sprite references)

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
| Web platform over desktop app | Easy to share, works everywhere, no installation needed | ✓ Validated |
| 3x integer scaling (960x600) | Pixel-perfect rendering without blur | ✓ Validated |
| Dual-canvas architecture | Native 320x200 game logic, upscaled display | ✓ Validated |
| Keep original physics | The challenge and "feel" comes from stiff controls | ✓ Validated |
| lockedVelocityX for jumps | Committed trajectory, no air control | ✓ Validated |
| Per-note oscillators | Reliable WebAudio playback without drift | ✓ Validated |
| Lazy AudioContext init | Browser autoplay policy compliance | ✓ Validated |
| Speed multiplier system | 10% increase per loop maintains C64 behavior | ✓ Validated |
| PNG sprites at 25% scale | Pixel-perfect rendering from high-res source | ✓ Validated |
| Ternary sprite encoding | Transparent/outline/fill for multi-color sprites | ✓ Validated |
| Water renders before floor | Correct z-order prevents edge bleeding | ✓ Validated |

---
*Last updated: 2026-01-28 after v3.0 milestone start*
