# Requirements: Snoopy C64 Recreation

**Defined:** 2026-01-28
**Core Value:** Authentic recreation of the original C64 game experience - same visuals, same physics, same level designs

## v3.0 Requirements

Requirements for Extended Visual Accuracy milestone. Based on video analysis of original C64 gameplay.

### Title Screen

- [x] **TITL-01**: "SNOOPY" letters display in different colors from C64 palette ✓
- [x] **TITL-02**: Letter colors cycle through palette every 10 frames (rainbow effect) ✓
- [x] **TITL-03**: Snoopy sprite auto-walks across title screen (demo mode) ✓
- [x] **TITL-04**: Demo walk loops continuously until key press ✓
- [x] **TITL-05**: Title text layout matches original (RADARSOFT header, copyright footer) ✓

### Stage 1 Corrections

- [x] **STG1-01**: Floor gap positioned at center of screen (~40px wide) ✓
- [x] **STG1-02**: Fences positioned at x=32 and x=288 (inset from screen edges) ✓

### Stage 2 Corrections

- [x] **STG2-01**: Three static spikes at x=80, x=160, x=240 ✓
- [x] **STG2-02**: Spike dimensions: 32px wide × 16px tall ✓

### Stage 3 Corrections

- [x] **STG3-01**: Blue water (#5050F0) renders in pit area ✓
- [x] **STG3-02**: Brown moving raft platform over water ✓
- [x] **STG3-03**: Black vertical support posts at water edges ✓

### Stage 4 Corrections

- [x] **STG4-01**: Static hanging blue bars from ceiling (not falling lasers) ✓
- [x] **STG4-02**: Blue bars at x=80, x=120, x=200, x=240 ✓
- [x] **STG4-03**: Bar dimensions: 8px wide × 40px tall ✓
- [x] **STG4-04**: Small floor spike near right fence (x=280) ✓

### Stage 5 Corrections

- [x] **STG5-01**: Skulls spawn from top of screen (not static positions) ✓
- [x] **STG5-02**: Skulls fall continuously at speed=2 ✓
- [x] **STG5-03**: New skulls spawn at configurable rate (~60 frames) ✓
- [x] **STG5-04**: Skull collision kills player ✓

### Stage 6 Corrections

- [ ] **STG6-01**: Red/pink water (#D07070) instead of blue (lava/acid visual)
- [ ] **STG6-02**: Two moving platforms over water
- [ ] **STG6-03**: Platforms move horizontally (synchronized or opposing)

## Future Requirements

Deferred to later milestones.

### Display

- **DISP-01**: Blue border frame renders around game area (C64-style #5050F0)
- **DISP-02**: Border visually frames the existing 320×200 game area
- **DISP-03**: Canvas expands to 368×248 to include border in canvas
- **DISP-04**: Coordinate system update for border offset throughout codebase

### UI Header

- **HEAD-01**: Copyright text at top of game area
- **HEAD-02**: Lives/level display in header area

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Stages 7-20 corrections | Not analyzed from video yet |
| Canvas resize | Complexity deferred - border can overlay existing |
| CRT shader effects | Polish feature, not accuracy |
| High score persistence | Different milestone focus |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| TITL-01 | Phase 12 | Complete |
| TITL-02 | Phase 12 | Complete |
| TITL-03 | Phase 12 | Complete |
| TITL-04 | Phase 12 | Complete |
| TITL-05 | Phase 12 | Complete |
| STG1-01 | Phase 13 | Complete |
| STG1-02 | Phase 13 | Complete |
| STG2-01 | Phase 13 | Complete |
| STG2-02 | Phase 13 | Complete |
| STG3-01 | Phase 13 | Complete |
| STG3-02 | Phase 13 | Complete |
| STG3-03 | Phase 13 | Complete |
| STG4-01 | Phase 14 | Complete |
| STG4-02 | Phase 14 | Complete |
| STG4-03 | Phase 14 | Complete |
| STG4-04 | Phase 14 | Complete |
| STG5-01 | Phase 15 | Complete |
| STG5-02 | Phase 15 | Complete |
| STG5-03 | Phase 15 | Complete |
| STG5-04 | Phase 15 | Complete |
| STG6-01 | Phase 16 | Pending |
| STG6-02 | Phase 16 | Pending |
| STG6-03 | Phase 16 | Pending |

**Coverage:**
- v3.0 requirements: 23 total
- Mapped to phases: 23
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-28*
*Last updated: 2026-01-28 after roadmap creation - 100% coverage validated*
