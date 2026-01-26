# Requirements: Snoopy C64 Visual Parity

**Defined:** 2026-01-26
**Core Value:** Pixel-perfect visual alignment with the original 1984 C64 game

## v2 Requirements

Requirements for visual parity release. Reference screenshots in `Screenshots/` folder.

### Title Screen

- [ ] **TITLE-01**: Display "RADARSOFT PROUDLY PRESENTS:" header text
- [ ] **TITLE-02**: Render "SnOOPy" logo with green/yellow color styling matching original
- [ ] **TITLE-03**: Show "HIT ANY KEY TO START" prompt
- [ ] **TITLE-04**: Display "COPYRIGHT '84 PROGRAM BY C.KRAMER" credit
- [ ] **TITLE-05**: Render Snoopy sprite on title screen below text

### Snoopy Sprite

- [ ] **SPRITE-01**: Increase Snoopy sprite size from 16x16 to match original (~24x21)
- [ ] **SPRITE-02**: Redraw idle sprite with black outline, white body, visible eye dot, ear bump
- [ ] **SPRITE-03**: Redraw walk frame 1 matching original leg position (subtle movement)
- [ ] **SPRITE-04**: Redraw walk frame 2 matching original animation style
- [ ] **SPRITE-05**: Redraw jump sprite with authentic airborne pose
- [ ] **SPRITE-06**: Update collision box to match new sprite dimensions

### Color Palette

- [ ] **COLOR-01**: Change background color from cyan (#70A4B2) to light gray matching original
- [ ] **COLOR-02**: Update floor color to match original green grass shade
- [ ] **COLOR-03**: Render hazard sprites (skulls, spikes) in black, not white
- [ ] **COLOR-04**: Add black outline to Snoopy sprite for visual clarity

### Scene Decorations

- [ ] **DECOR-01**: Add brown wooden fence sprites at left screen edge
- [ ] **DECOR-02**: Add brown wooden fence sprites at right screen edge
- [ ] **DECOR-03**: Fences should be consistent decorative elements across all levels

### Hazard Sprites

- [ ] **HAZ-01**: Redraw skull hazard with white eye holes on black body (matching snoopy_1.png)
- [ ] **HAZ-02**: Redraw spike/triangle hazard as solid black triangle (matching snoopy_6.png)
- [ ] **HAZ-03**: Render blue vertical pillars for laser beams (matching snoopy_2.png, snoopy_3.png)

### Water/Pit Visuals

- [ ] **WATER-01**: Render blue water fill in pit areas (matching snoopy_4.png, snoopy_5.png)
- [ ] **WATER-02**: Wooden log platforms should appear brown over blue water
- [ ] **WATER-03**: Water color should match original C64 blue shade

### Level Layout Alignment

- [ ] **LAYOUT-01**: Audit Level 1 pit position against original screenshot
- [ ] **LAYOUT-02**: Audit Level 2 spike positions against original
- [ ] **LAYOUT-03**: Audit Level 3 pillar/laser positions against original
- [ ] **LAYOUT-04**: Audit Level 4-5 hazard positions against original
- [ ] **LAYOUT-05**: Audit water levels (6-8) platform and pit positions
- [ ] **LAYOUT-06**: Adjust any level layouts that don't match original

### HUD Alignment

- [ ] **HUD-01**: Match original HUD font style and positioning
- [ ] **HUD-02**: Level name display matches original positioning and style

## Future Requirements (v3+)

### Extended Visual Polish

- **VFX-01**: CRT scanline effect toggle
- **VFX-02**: Screen flicker on death (authentic CRT behavior)
- **VFX-03**: Color cycling effects where applicable

## Out of Scope

| Feature | Reason |
|---------|--------|
| New sprite animations | Only recreate original frames, don't invent new ones |
| Hi-res sprite alternatives | Authentic C64 look requires original resolution sprites |
| Modern color schemes | Visual parity means matching original exactly |
| New decorative elements | Only add what exists in original game |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| TITLE-01 | Phase 8 | Pending |
| TITLE-02 | Phase 8 | Pending |
| TITLE-03 | Phase 8 | Pending |
| TITLE-04 | Phase 8 | Pending |
| TITLE-05 | Phase 8 | Pending |
| SPRITE-01 | Phase 8 | Pending |
| SPRITE-02 | Phase 8 | Pending |
| SPRITE-03 | Phase 8 | Pending |
| SPRITE-04 | Phase 8 | Pending |
| SPRITE-05 | Phase 8 | Pending |
| SPRITE-06 | Phase 8 | Pending |
| COLOR-01 | Phase 9 | Complete |
| COLOR-02 | Phase 9 | Complete |
| COLOR-03 | Phase 9 | Complete |
| COLOR-04 | Phase 9 | Complete |
| DECOR-01 | Phase 9 | Complete |
| DECOR-02 | Phase 9 | Complete |
| DECOR-03 | Phase 9 | Complete |
| HAZ-01 | Phase 9 | Complete |
| HAZ-02 | Phase 9 | Complete |
| HAZ-03 | Phase 9 | Complete |
| WATER-01 | Phase 10 | Pending |
| WATER-02 | Phase 10 | Pending |
| WATER-03 | Phase 10 | Pending |
| LAYOUT-01 | Phase 10 | Pending |
| LAYOUT-02 | Phase 10 | Pending |
| LAYOUT-03 | Phase 10 | Pending |
| LAYOUT-04 | Phase 10 | Pending |
| LAYOUT-05 | Phase 10 | Pending |
| LAYOUT-06 | Phase 10 | Pending |
| HUD-01 | Phase 10 | Pending |
| HUD-02 | Phase 10 | Pending |

**Coverage:**
- v2 requirements: 32 total
- Mapped to phases: 32
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-26*
*Reference: Screenshots/snoopy_1-8.png, Screenshots/snoopy-sprite_1-5.png*
