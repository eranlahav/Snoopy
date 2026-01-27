# Phase 11: Visual Verification Pass - Research

**Researched:** 2026-01-27
**Domain:** Visual QA, Side-by-Side Comparison, Human Verification Process
**Confidence:** HIGH

## Summary

Phase 11 is the final verification pass for v2.0 Visual Parity milestone. This phase does NOT implement new features - instead, it systematically verifies all visual elements against original C64 reference screenshots and obtains human sign-off on visual parity.

The verification approach is structured around:

1. **Comprehensive checklist**: All 32 v2 requirements mapped to specific visual tests
2. **Side-by-side methodology**: Run game and compare directly against reference screenshots
3. **Gap identification**: Document any discrepancies found during verification
4. **Gap closure**: Create targeted fixes for any issues discovered
5. **Human sign-off**: Final approval from user that visual parity is achieved

Key verification areas:
- **Title Screen** (TITLE-01 through TITLE-05): Header, logo, prompt, credit, sprite
- **Snoopy Sprite** (SPRITE-01 through SPRITE-06): Size, appearance, animation frames
- **Color Palette** (COLOR-01 through COLOR-04): Background, floor, hazards, outline
- **Scene Decorations** (DECOR-01 through DECOR-03): Fences at both edges
- **Hazard Sprites** (HAZ-01 through HAZ-03): Skulls, spikes, laser beams
- **Water/Pit Visuals** (WATER-01 through WATER-03): Blue water fill, platforms
- **Level Layout** (LAYOUT-01 through LAYOUT-06): Positions match screenshots
- **HUD Alignment** (HUD-01 through HUD-02): Font style and positioning

**Primary recommendation:** Create a comprehensive verification checklist with specific visual tests for each requirement category. Execute systematically level-by-level, document any discrepancies, fix issues found, then obtain final human sign-off.

## Standard Stack

This phase uses NO new dependencies - it's a verification/QA phase.

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Human eyes | N/A | Visual comparison | Only reliable way to verify visual parity |
| Reference screenshots | Local | Ground truth | Screenshots/snoopy_*.png are the target |
| Running game | `npm run dev` | Test subject | Compare live game against screenshots |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Browser DevTools | Built-in | Pixel inspection | If exact color verification needed |
| Screenshot tool | OS native | Capture comparison | Document side-by-side results |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Manual verification | Automated pixel diff | C64 emulator screenshots have compression artifacts - manual is more reliable |
| Single pass | Multiple pass | One comprehensive pass is sufficient if systematic |

**Installation:**
```bash
# No new dependencies - verification phase
npm run dev  # Run game for testing
```

## Architecture Patterns

### Recommended Verification Structure
```
Phase 11 Verification:
├── Plan 11-01: Verification Checklist + Title Screen
│   ├── Create comprehensive checklist
│   ├── Verify title screen (TITLE-01 through TITLE-05)
│   └── Document any gaps
├── Plan 11-02: Snoopy Sprite + Color Palette
│   ├── Verify sprite appearance (SPRITE-01 through SPRITE-06)
│   ├── Verify colors (COLOR-01 through COLOR-04)
│   └── Document any gaps
├── Plan 11-03: Decorations + Hazards + Water
│   ├── Verify fences (DECOR-01 through DECOR-03)
│   ├── Verify hazards (HAZ-01 through HAZ-03)
│   ├── Verify water (WATER-01 through WATER-03)
│   └── Document any gaps
├── Plan 11-04: Level Layout Audit
│   ├── Verify layouts (LAYOUT-01 through LAYOUT-06)
│   ├── Verify HUD (HUD-01 through HUD-02)
│   └── Document any gaps
└── Plan 11-05: Gap Closure + Final Sign-off
    ├── Fix any issues found in Plans 01-04
    ├── Re-verify fixes
    └── Obtain human sign-off
```

### Pattern 1: Visual Verification Checklist

**What:** Structured checklist mapping requirements to specific visual tests with pass/fail criteria.

**When to use:** Every verification task.

**Example:**
```markdown
## TITLE-01: Header Text
**Requirement:** Display "RADARSOFT PROUDLY PRESENTS:" header text
**Test:** Start game, observe title screen
**Expected:** Gray text reading "RADARSOFT PROUDLY PRESENTS:" centered near top
**Reference:** Screenshots/snoopy_8.png
**Result:** [ ] PASS / [ ] FAIL
**Notes:** _______________
```

### Pattern 2: Side-by-Side Comparison Method

**What:** Direct visual comparison of running game against reference screenshot.

**When to use:** Verifying visual elements.

**Example:**
```
1. Open reference screenshot (Screenshots/snoopy_X.png) in image viewer
2. Run game (npm run dev) in browser window
3. Navigate to matching level/screen
4. Position windows side-by-side
5. Compare element-by-element:
   - Position (left/right/center alignment)
   - Color (approximate match to C64 palette)
   - Shape (sprite silhouette, hazard form)
   - Size (relative proportions)
6. Document discrepancies with specific details
```

### Pattern 3: Gap Documentation Format

**What:** Structured format for recording visual discrepancies.

**When to use:** When verification reveals issues.

**Example:**
```markdown
## Gap: [Descriptive Name]
**Requirement:** [ID - e.g., SPRITE-02]
**Expected:** [What should appear based on screenshot]
**Actual:** [What currently appears in game]
**Severity:** CRITICAL / MAJOR / MINOR
**Fix Location:** [File and approximate location]
**Proposed Fix:** [Brief description of change needed]
```

### Pattern 4: Human Verification Sign-off

**What:** Formal approval process for visual parity.

**When to use:** After all gaps are closed.

**Example:**
```markdown
## Visual Parity Sign-off

**Verifier:** [User name/identifier]
**Date:** [ISO date]

### Verification Summary
- Title Screen: [ ] Approved
- Snoopy Sprite: [ ] Approved
- Color Palette: [ ] Approved
- Decorations: [ ] Approved
- Hazards: [ ] Approved
- Water Visuals: [ ] Approved
- Level Layouts: [ ] Approved
- HUD: [ ] Approved

### Overall Assessment
[ ] VISUAL PARITY ACHIEVED - v2.0 milestone complete
[ ] GAPS REMAIN - additional work needed

### Notes:
[Any observations, minor deviations accepted, etc.]
```

### Anti-Patterns to Avoid

- **Rushing verification**: Systematic checking catches issues that quick glances miss
- **Skipping levels**: Every level may have unique visual elements
- **Ignoring minor discrepancies**: Document everything, decide later what matters
- **Fixing without documenting**: Always log gaps BEFORE fixing
- **Self-sign-off**: Phase requires HUMAN verification, not automated approval

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Pixel-perfect comparison | Automated diff tool | Human visual comparison | C64 screenshot artifacts make automation unreliable |
| Checklist format | Ad-hoc notes | Structured markdown tables | Consistent, traceable results |
| Gap tracking | Memory | Written documentation | Prevents regression, enables review |

**Key insight:** Visual verification is inherently a human task. The goal is to structure the process so nothing is missed, not to automate the judgment.

## Common Pitfalls

### Pitfall 1: Screenshot Resolution Differences
**What goes wrong:** Reference screenshots are at different scale than game window.
**Why it happens:** C64 screenshots may be enlarged, game runs at 3x scale (960x600).
**How to avoid:** Compare relative proportions, not absolute pixels. Focus on shape, position ratios, color.
**Warning signs:** Elements look "wrong size" when game is actually correct at native resolution.

### Pitfall 2: C64 Palette Variation
**What goes wrong:** Colors don't match exactly due to different C64 emulator palettes.
**Why it happens:** Different emulators render C64 colors slightly differently.
**How to avoid:** Accept approximate color match. C64_COLORS uses authentic palette from c64-wiki.
**Warning signs:** Spending hours on exact hex match when "close enough" is sufficient.

### Pitfall 3: Missing Animation Frame Verification
**What goes wrong:** Idle sprite looks correct but walk frames are wrong.
**Why it happens:** Only checking static screenshots, not animation.
**How to avoid:** Walk Snoopy left/right to verify walk animation. Jump to verify jump sprite.
**Warning signs:** User notices "something off" about movement even when screenshots match.

### Pitfall 4: Level-Specific Elements Forgotten
**What goes wrong:** Verification passes on Level 1 but Level 5 skulls are wrong.
**Why it happens:** Not navigating to every level with unique elements.
**How to avoid:** Checklist includes specific levels for each element type:
- Level 1: Pit position
- Level 5: Skull positions
- Levels 6-8: Water appearance
- Level 9-10: Laser color
**Warning signs:** "It looked fine in testing" but fails on specific level.

### Pitfall 5: Title Screen Overlooked
**What goes wrong:** Gameplay is verified but title screen has issues.
**Why it happens:** Starting game immediately dismisses title screen.
**How to avoid:** Explicit title screen verification as first step before any key press.
**Warning signs:** Logo colors wrong, sprite position off, text missing.

## Code Examples

Phase 11 is primarily verification, not coding. However, some patterns for documenting and gap closure:

### Verification Result Documentation

```markdown
## Phase 11 Verification Results

### Timestamp: 2026-01-27T[TIME]Z

### Title Screen Verification (Screenshots/snoopy_8.png)

| ID | Requirement | Expected | Actual | Status |
|----|-------------|----------|--------|--------|
| TITLE-01 | Header text | "RADARSOFT PROUDLY PRESENTS:" in gray | Matches | PASS |
| TITLE-02 | Logo styling | "SnOOPy" with green S,n,P,y and yellow O,O | Matches | PASS |
| TITLE-03 | Prompt text | "HIT ANY KEY TO START" | Matches | PASS |
| TITLE-04 | Credit text | "COPYRIGHT '84 PROGRAM BY C.KRAMER" | Matches | PASS |
| TITLE-05 | Snoopy sprite | Sprite below text, facing right | Matches | PASS |

### Snoopy Sprite Verification (Screenshots/snoopy-sprite_*.png)

| ID | Requirement | Expected | Actual | Status |
|----|-------------|----------|--------|--------|
| SPRITE-01 | Size ~24x21 | Larger than 16x16, visible details | PNG scaled 25% = 34x64 display | PASS |
| SPRITE-02 | Idle pose | Black outline, white body, ear, eye dot | Matches reference | PASS |
| SPRITE-03 | Walk frame 1 | Legs slightly apart | Visible in animation | PASS |
| SPRITE-04 | Walk frame 2 | Legs together | Visible in animation | PASS |
| SPRITE-05 | Jump pose | Legs trailing | Visible when jumping | PASS |
| SPRITE-06 | Collision box | Matches sprite bounds | Gameplay confirms | PASS |

[... continue for all categories ...]
```

### Gap Closure Code Pattern

If gaps are found, fix pattern:

```typescript
// Example: If title screen sprite position needs adjustment

// In src/constants.ts - TITLE_SCREEN section:
export const TITLE_SCREEN = {
  // ... existing ...

  // ADJUSTED based on Phase 11 verification against snoopy_8.png
  SPRITE_X: 143,    // Was: 148, adjusted for centering
  SPRITE_Y: 130,    // Was: 155, adjusted to match reference
} as const;
```

### Final Sign-off Template

```markdown
# v2.0 Visual Parity - Final Sign-off

**Date:** 2026-01-27
**Phase:** 11 - Visual Verification Pass
**Milestone:** v2.0 Visual Parity

## Verification Summary

### Requirements Verified: 32/32

| Category | Requirements | Status |
|----------|--------------|--------|
| Title Screen | TITLE-01 to TITLE-05 | ALL PASS |
| Snoopy Sprite | SPRITE-01 to SPRITE-06 | ALL PASS |
| Color Palette | COLOR-01 to COLOR-04 | ALL PASS |
| Decorations | DECOR-01 to DECOR-03 | ALL PASS |
| Hazards | HAZ-01 to HAZ-03 | ALL PASS |
| Water/Pits | WATER-01 to WATER-03 | ALL PASS |
| Level Layout | LAYOUT-01 to LAYOUT-06 | ALL PASS |
| HUD | HUD-01 to HUD-02 | ALL PASS |

### Side-by-Side Comparison Results

| Reference | Game State | Match Quality |
|-----------|------------|---------------|
| snoopy_1.png (Level 5 skulls) | Level 5 gameplay | MATCHES |
| snoopy_2.png (Laser level) | Level 9-10 gameplay | MATCHES |
| snoopy_4.png (Water level) | Level 7 gameplay | MATCHES |
| snoopy_6.png (Spikes) | Level with spikes | MATCHES |
| snoopy_7.png (Level 1 pit) | Level 1 gameplay | MATCHES |
| snoopy_8.png (Title screen) | Title screen | MATCHES |
| snoopy-sprite_*.png | Snoopy animations | MATCHES |

## Human Sign-off

**Visual parity with original C64 game: CONFIRMED**

**Signed:** [User identifier]
**Date:** [ISO date]

---
*v2.0 Visual Parity milestone complete*
```

## Verification Matrix

Complete mapping of requirements to verification approach:

### Title Screen Requirements (snoopy_8.png)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| TITLE-01 | Header text | View title screen | "RADARSOFT PROUDLY PRESENTS:" visible, gray color |
| TITLE-02 | Logo styling | View title screen | "SnOOPy" with green/yellow per-letter colors |
| TITLE-03 | Prompt text | View title screen | "HIT ANY KEY TO START" visible, gray color |
| TITLE-04 | Credit text | View title screen | "COPYRIGHT '84 PROGRAM BY C.KRAMER" visible |
| TITLE-05 | Sprite position | View title screen | Snoopy sprite visible below text |

### Snoopy Sprite Requirements (snoopy-sprite_*.png, gameplay)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| SPRITE-01 | Sprite size | Visual comparison | Larger than v1, ~24x21 native (34x64 display) |
| SPRITE-02 | Idle appearance | Stand still in game | Black outline, white body, ear bump, eye dot |
| SPRITE-03 | Walk frame 1 | Walk left/right | Legs apart animation visible |
| SPRITE-04 | Walk frame 2 | Walk left/right | Legs together animation visible |
| SPRITE-05 | Jump appearance | Press jump | Legs trailing back pose |
| SPRITE-06 | Collision box | Play levels | Collisions feel accurate to sprite bounds |

### Color Palette Requirements (all gameplay screenshots)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| COLOR-01 | Background color | Any level | Light gray (not cyan) |
| COLOR-02 | Floor color | Any level | Green grass shade |
| COLOR-03 | Hazard colors | Level 5 skulls, spikes | Black hazards |
| COLOR-04 | Snoopy outline | Gameplay | Black outline visible on sprite |

### Decoration Requirements (snoopy_1.png, snoopy_2.png)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| DECOR-01 | Left fence | Any level | Brown wooden fence at left edge |
| DECOR-02 | Right fence | Any level | Brown wooden fence at right edge |
| DECOR-03 | Fence consistency | Multiple levels | Fences appear same on all levels |

### Hazard Requirements (snoopy_1.png, snoopy_2.png, snoopy_6.png)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| HAZ-01 | Skull appearance | Level 5 | Black skulls with white eye holes |
| HAZ-02 | Spike appearance | Level 2 or 6 | Solid black triangles |
| HAZ-03 | Laser color | Level 9-10 | Blue vertical bars |

### Water Requirements (snoopy_4.png, snoopy_5.png)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| WATER-01 | Water in pits | Level 7-8 | Blue water fill in pit areas |
| WATER-02 | Platforms over water | Level 7-8 | Brown platforms visible over blue |
| WATER-03 | Water color | Level 7-8 | C64 blue (#0000AA) |

### Level Layout Requirements (various screenshots)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| LAYOUT-01 | Level 1 pit | Level 1 vs snoopy_7.png | Pit position matches |
| LAYOUT-02 | Level 2 spikes | Level 2 | Spike positions reasonable |
| LAYOUT-03 | Level 3 pillars | Level 3 | Pillar layout correct |
| LAYOUT-04 | Level 4-5 hazards | Levels 4-5 vs snoopy_1.png | Hazard positions match |
| LAYOUT-05 | Water level layouts | Levels 6-8 vs snoopy_4.png | Pit and platform positions match |
| LAYOUT-06 | Any adjustments | All levels | No obvious position errors |

### HUD Requirements (all gameplay screenshots)

| ID | What to Verify | How to Test | Pass Criteria |
|----|----------------|-------------|---------------|
| HUD-01 | Font style | Any gameplay | 8px monospace-style text |
| HUD-02 | Element positioning | Any gameplay | LIVES left, Level name center, SCORE right |

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Ad-hoc testing | Systematic checklist | Phase 11 | Nothing missed |
| Developer sign-off | Human verification | Phase 11 | True visual parity confirmed |
| Single screenshot | Multiple reference images | v2.0 | Comprehensive coverage |

**Deprecated/outdated:**
- Informal "looks good" approval
- Checking only title screen or single level

## Open Questions

All questions should be resolved during verification, not before:

1. **Minor color variations acceptable?**
   - What we know: C64 emulators have palette variation
   - What's unclear: How strict is "exact match"?
   - Recommendation: Accept close match to c64-wiki palette, document any significant deviation

2. **Animation timing verification?**
   - What we know: Walk animation exists with two frames
   - What's unclear: Is frame timing (100ms) accurate to original?
   - Recommendation: Verify animation is visible and smooth, exact timing is Phase 8 decision

3. **Levels not in screenshots?**
   - What we know: We have screenshots for levels 1, 5, some water levels, laser levels
   - What's unclear: How to verify levels 11-19 which have no reference screenshots
   - Recommendation: Verify general visual consistency (fences, colors, hazard types)

## Sources

### Primary (HIGH confidence)
- **Reference Screenshots** (in project):
  - `Screenshots/snoopy_1.png` - Level 5, skulls, fences, background color
  - `Screenshots/snoopy_2.png` - Laser level, blue lasers, spikes
  - `Screenshots/snoopy_4.png` - Water level, blue water, brown platform
  - `Screenshots/snoopy_6.png` - Spike level, black triangular spikes
  - `Screenshots/snoopy_7.png` - Level 1, pit position, fences
  - `Screenshots/snoopy_8.png` - Title screen, logo colors, text layout
  - `Screenshots/snoopy-sprite_*.png` - Snoopy sprite close-ups

### Secondary (MEDIUM confidence)
- **Prior Phase Documentation**:
  - `08-RESEARCH.md` - Sprite dimensions, title screen layout decisions
  - `09-RESEARCH.md` - Color palette values, fence design
  - `10-RESEARCH.md` - Water rendering, level layout audit approach

### Tertiary (LOW confidence)
- YouTube video reference (mentioned but not directly analyzed)

## Metadata

**Confidence breakdown:**
- Verification methodology: HIGH - Standard QA practice
- Checklist coverage: HIGH - All 32 requirements mapped
- Gap closure approach: HIGH - Proven pattern from prior phases
- Human sign-off process: HIGH - Clear structure for approval

**Research date:** 2026-01-27
**Valid until:** 7 days (verification should happen immediately)

---

## RESEARCH COMPLETE

**Phase:** 11 - Visual Verification Pass
**Confidence:** HIGH

### Key Findings

- Phase 11 is verification-only, no new features to implement
- All 32 v2 requirements already implemented in Phases 8-10
- Systematic checklist approach ensures nothing is missed
- Side-by-side comparison against reference screenshots is the gold standard
- Human sign-off is required for milestone completion

### File Created

`.planning/phases/11-visual-verification/11-RESEARCH.md`

### Confidence Assessment

| Area | Level | Reason |
|------|-------|--------|
| Verification Process | HIGH | Standard QA methodology |
| Checklist Coverage | HIGH | All requirements mapped |
| Gap Closure | HIGH | Pattern proven in Phases 8-10 |

### Open Questions

- Minor color variation tolerance (resolve during verification)
- Levels without reference screenshots (verify general consistency)

### Ready for Planning

Research complete. Planner can now create PLAN.md files for systematic verification.
