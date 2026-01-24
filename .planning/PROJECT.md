# Snoopy C64 Game Recreation

## What This Is

A faithful web-based recreation of the 1984 Commodore 64 platformer "Snoopy" - a challenging 20-level side-scrolling game where Snoopy must navigate from left to right avoiding hazards. This is a personal nostalgia project to relive childhood memories and share the experience with family and friends through a modern web browser.

## Core Value

Authentic recreation of the original C64 game experience - same visuals, same physics, same level designs - but running smoothly at modern resolutions so it can be enjoyed today.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Player can control Snoopy (left, right, jump) with keyboard
- [ ] Original C64 visual aesthetic (320x200 palette upscaled to 1024x768)
- [ ] All 20 original levels accurately recreated with correct layouts
- [ ] Original stiff platformer physics (no air control, fixed jump arcs)
- [ ] Pixel-perfect collision detection like the original
- [ ] Original sprite animations (idle, walk, jump, death)
- [ ] Lives system (3 lives, lose one per death, game over returns to title)
- [ ] Level progression (reach right edge to complete level)
- [ ] Death mechanics (instant reset to level start on hazard collision)
- [ ] Loop-back feature (after level 20, restart at level 1 with increased speed)
- [ ] Modern chiptune version of "The Entertainer" background music
- [ ] Authentic sound effects (jump, walk, death sounds)
- [ ] Level title display between levels
- [ ] Score/lives display in top bar
- [ ] Smooth 60fps performance in modern browsers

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
| Web platform over desktop app | Easy to share, works everywhere, no installation needed | — Pending |
| 1024x768 resolution | Modern resolution while maintaining 4:3 aspect ratio of original | — Pending |
| Crisp pixel art style | Upscaled original look, not redrawn or smoothed | — Pending |
| Keep original physics | The challenge and "feel" comes from stiff controls | — Pending |
| Modern chiptune music | Avoid SID conversion complexity, create new 8-bit version | — Pending |
| All 20 levels first | Complete experience more important than prototype | — Pending |
| No new features | Authenticity over quality-of-life improvements | — Pending |

---
*Last updated: 2026-01-24 after initialization*
