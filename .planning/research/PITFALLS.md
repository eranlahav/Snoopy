# Pitfalls Research

**Domain:** HTML5 Retro Platformer Recreation (C64 style)
**Researched:** 2026-01-24
**Confidence:** HIGH (based on MDN documentation, Gaffer on Games, web.dev)

## Critical Pitfalls

### Pitfall 1: Blurry Pixel Art from Canvas Interpolation

**What goes wrong:**
Upscaled pixel art appears soft and blurry instead of having sharp, blocky pixels. The authentic C64 look is destroyed by modern anti-aliasing.

**Why it happens:**
Both canvas and CSS default to bilinear interpolation for image scaling. Canvas `imageSmoothingEnabled` defaults to `true`, and CSS `image-rendering` defaults to `auto` (smooth). Most developers don't realize there are TWO layers of potential smoothing.

**How to avoid:**
Apply BOTH fixes - they address different scaling stages:

```javascript
// Canvas context smoothing
ctx.imageSmoothingEnabled = false;
```

```css
/* CSS rendering */
canvas {
  image-rendering: pixelated;
  image-rendering: crisp-edges; /* Fallback for older browsers */
}
```

**Warning signs:**
- Sprites look "soft" or fuzzy at edges
- Tile borders appear to blend together
- Colors look washed out at sprite boundaries
- Screenshots don't match reference C64 screenshots

**Phase to address:**
Phase 1 (Rendering Setup) - This must be configured at canvas initialization, before any sprites are drawn.

---

### Pitfall 2: Non-Integer Scaling Causes Uneven Pixels

**What goes wrong:**
Some pixels appear larger than others, creating a "wobbling" or uneven grid effect when the character moves. The game looks authentic in screenshots but jittery in motion.

**Why it happens:**
Scaling by non-integer multiples (e.g., 320x200 to 1024x768 = 3.2x scale) means some pixels must be drawn larger to fill the space. With CSS `pixelated`, the browser rounds differently for different pixels.

**How to avoid:**
Use integer scaling multiples ONLY:
- 320x200 -> 960x600 (3x) - letterbox the remaining space
- Or use 320x200 -> 1280x800 (4x) and crop/letterbox
- Canvas internal resolution must be original resolution (320x200)
- CSS scales to integer multiple
- Letterbox remaining space with black bars

```javascript
// Canvas at original resolution
canvas.width = 320;
canvas.height = 200;

// CSS scales to nearest integer multiple
const scale = Math.floor(Math.min(
  window.innerWidth / 320,
  window.innerHeight / 200
));
canvas.style.width = (320 * scale) + 'px';
canvas.style.height = (200 * scale) + 'px';
```

**Warning signs:**
- Some character pixels appear larger during movement
- Vertical lines appear to "shimmer"
- Grid alignment looks inconsistent
- Different on different monitor DPIs

**Phase to address:**
Phase 1 (Rendering Setup) - Part of initial canvas configuration. Requires understanding target resolution vs. display resolution from the start.

---

### Pitfall 3: Variable Timestep Physics Breaks Retro Feel

**What goes wrong:**
Jump heights vary slightly between frames. Movement feels "floaty" compared to the original. Physics behaves differently on 60Hz vs. 144Hz monitors. Collision detection misses objects at high framerates.

**Why it happens:**
Using `deltaTime` directly in physics calculations makes movement framerate-dependent. C64 games had deterministic, fixed-rate physics tied to the display refresh. Variable timestep introduces subtle inconsistencies that feel "modern" rather than "retro."

**How to avoid:**
Use a fixed timestep accumulator pattern (from Gaffer on Games):

```javascript
const PHYSICS_TIMESTEP = 1/60; // 60Hz physics like original C64
let accumulator = 0;
let previousState = null;
let currentState = getState();

function gameLoop(timestamp) {
  const frameTime = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  accumulator += frameTime;

  // Fixed physics updates
  while (accumulator >= PHYSICS_TIMESTEP) {
    previousState = {...currentState};
    updatePhysics(PHYSICS_TIMESTEP);
    accumulator -= PHYSICS_TIMESTEP;
  }

  // Interpolate for smooth rendering (or skip for authentic stutter)
  const alpha = accumulator / PHYSICS_TIMESTEP;
  render(currentState, previousState, alpha);

  requestAnimationFrame(gameLoop);
}
```

**For maximum authenticity**, skip interpolation entirely - the original had frame-locked rendering.

**Warning signs:**
- Jump height varies by 1-2 pixels between attempts
- Character moves faster on higher refresh rate monitors
- Physics feels "smoother" than reference video of original
- Collision detection inconsistent at screen edges

**Phase to address:**
Phase 2 (Core Game Loop) - Must be established before any physics or movement code is written. Retrofitting fixed timestep is painful.

---

### Pitfall 4: Modern Easing/Smoothing Destroys Authenticity

**What goes wrong:**
Movement feels too polished. Jumps have subtle acceleration curves. Camera follows player with smooth interpolation. The game looks like a "retro-styled" modern game rather than an authentic recreation.

**Why it happens:**
Modern game development habits include lerping, easing functions, and smooth camera following by default. Developers unconsciously apply polish that didn't exist on C64 hardware.

**How to avoid:**
Actively resist "improvements":

```javascript
// WRONG - Modern smooth movement
player.x = lerp(player.x, targetX, 0.1);

// CORRECT - C64 style immediate movement
player.x = targetX;

// WRONG - Smooth camera
camera.x = lerp(camera.x, player.x, 0.05);

// CORRECT - Locked camera (or screen-based scrolling)
if (player.x > camera.x + SCREEN_WIDTH) {
  camera.x += SCREEN_WIDTH; // Instant snap
}
```

**Specific anti-patterns to avoid:**
- `lerp()` or `smoothstep()` on any movement
- Acceleration curves on player velocity
- Deceleration/friction on stop
- Sub-pixel rendering for smooth movement
- Camera smoothing/following

**Warning signs:**
- Movement feels "satisfying" rather than "stiff"
- Stopping feels gradual rather than instant
- Camera movement feels natural
- Side-by-side comparison with original shows timing differences

**Phase to address:**
Phase 2 (Movement) and Phase 3 (Physics) - Requires discipline throughout development. Document which "improvements" are intentionally NOT included.

---

### Pitfall 5: Audio Autoplay Policy Causes Silent Game Start

**What goes wrong:**
Game loads with no audio. Players click start, nothing plays. Audio randomly starts after some interaction. First sound is delayed or cut off.

**Why it happens:**
Modern browsers (Chrome, Safari, Firefox) enforce autoplay policies. AudioContext starts in "suspended" state. Audio must be explicitly resumed after a user gesture. This catches almost every game developer the first time.

**How to avoid:**
Handle AudioContext state explicitly:

```javascript
let audioCtx = null;

// Initialize on first user interaction
function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

// Attach to user interaction
document.addEventListener('click', initAudio, { once: false });
document.addEventListener('keydown', initAudio, { once: false });

// For title screen
startButton.addEventListener('click', () => {
  initAudio();
  startGame();
});
```

**Warning signs:**
- Sound works in development (you've clicked around)
- Sound fails on fresh page load
- Sound works on desktop but not mobile
- Console shows "AudioContext was not allowed to start"

**Phase to address:**
Phase 4 (Audio Integration) - But prepare for it from Phase 1 by designing UI that requires user interaction before gameplay.

---

### Pitfall 6: Input Lag from Event-Based Key Handling

**What goes wrong:**
Controls feel sluggish. Key presses register late. Holding keys causes repeated firing instead of continuous action. Input feels inconsistent compared to the snappy original.

**Why it happens:**
Using `keydown` events directly for game input introduces browser event loop latency. The `repeat` property fires multiple events at browser-controlled intervals, not game-controlled intervals. Events can queue up or be missed.

**How to avoid:**
Poll input state in the game loop, don't react to events:

```javascript
// Track key states
const keys = {};

document.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  e.preventDefault(); // Prevent browser shortcuts
});

document.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// In game loop - poll state
function update() {
  if (keys['ArrowLeft']) {
    player.moveLeft();
  }
  if (keys['ArrowRight']) {
    player.moveRight();
  }
  if (keys['Space'] && !player.jumping) {
    player.jump();
  }
}
```

Use `e.code` not `e.key` for physical key position (consistent across keyboard layouts).

**Warning signs:**
- Controls feel delayed by 1-2 frames
- Holding a key causes stutter-stepping
- Key combinations miss inputs
- Different feel than keyboard test utilities

**Phase to address:**
Phase 2 (Input Handling) - Must be established before movement code. The polling pattern affects how all input-dependent code is structured.

---

### Pitfall 7: Pixel-Perfect Collision Breaks at Scale

**What goes wrong:**
Collision detection that worked at original resolution fails when displayed at scaled resolution. Character clips through platforms. Hit detection is inconsistent. Collision boxes visually don't match sprites.

**Why it happens:**
Mixing scaled and unscaled coordinate systems. Performing collision in screen space instead of game space. Floating-point positions causing off-by-one errors.

**How to avoid:**
All game logic in original resolution, never screen resolution:

```javascript
// WRONG - Screen coordinates
const screenX = event.clientX - canvas.getBoundingClientRect().left;
if (player.screenX < obstacle.screenX + obstacle.screenWidth) { ... }

// CORRECT - Game coordinates only
const gameX = Math.floor((event.clientX - rect.left) / scale);
if (player.x < obstacle.x + obstacle.width) { ... }

// Convert for rendering only
function render() {
  ctx.drawImage(sprite,
    player.x, player.y,  // Game coordinates on internal canvas
    TILE_SIZE, TILE_SIZE
  );
  // CSS scaling handles the rest
}
```

**Warning signs:**
- Collision works at 1x scale, fails at 3x
- Mouse clicks don't align with sprites
- Hit detection varies by monitor/resolution
- Platform edges inconsistent

**Phase to address:**
Phase 1 (Coordinate System) and Phase 3 (Collision Detection) - Establish game-space-only rule in Phase 1, enforce in Phase 3.

---

### Pitfall 8: Canvas Redraw Every Frame Causes Performance Issues

**What goes wrong:**
Game runs at 60fps on desktop but stutters on lower-end devices. Frame drops during busy scenes. Battery drain on laptops/mobile. Inconsistent performance.

**Why it happens:**
Redrawing entire tilemap and all sprites every frame when only a few things changed. Not using offscreen canvas for static elements. Canvas state changes (fills, styles) on every draw call.

**How to avoid:**
Layer-based rendering with dirty tracking:

```javascript
// Separate canvases for different update frequencies
const bgCanvas = document.createElement('canvas');  // Rarely changes
const gameCanvas = document.createElement('canvas'); // Every frame
const uiCanvas = document.createElement('canvas');   // On events

// Background drawn once, re-composited
function renderBackground() {
  bgCtx.drawImage(tilemapImage, ...);  // Once on level load
}

// Composite layers each frame
function render() {
  ctx.drawImage(bgCanvas, 0, 0);   // Pre-rendered
  drawSprites(gameCanvas);          // Only moving objects
  ctx.drawImage(gameCanvas, 0, 0);
  ctx.drawImage(uiCanvas, 0, 0);    // Pre-rendered
}
```

Also batch draw calls by state:
```javascript
// WRONG - State changes between each sprite
sprites.forEach(s => {
  ctx.fillStyle = s.color;  // State change
  ctx.fillRect(s.x, s.y, s.w, s.h);
});

// CORRECT - Group by state
const byColor = groupBy(sprites, 'color');
Object.entries(byColor).forEach(([color, sprites]) => {
  ctx.fillStyle = color;  // One state change
  sprites.forEach(s => ctx.fillRect(s.x, s.y, s.w, s.h));
});
```

**Warning signs:**
- Performance profiler shows drawImage as bottleneck
- Frame time spikes during scrolling
- Smooth on desktop, stuttery on laptop
- GPU memory usage higher than expected

**Phase to address:**
Phase 1 (Rendering Architecture) - The layered canvas approach must be designed upfront. Retrofitting is expensive.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Using `deltaTime * velocity` directly | Simple movement code | Framerate-dependent physics, subtle bugs | Never for retro recreation |
| Global mutable game state | Easy to prototype | Hard to debug, save/load breaks | Never - use explicit state object |
| Inline magic numbers for collision | Quick to write | Impossible to tune, inconsistent | Never - use constants |
| CSS scaling without integer check | Works on your monitor | Broken on other DPIs | Never |
| Event-based input handling | Familiar pattern | Input lag, missed inputs | Never for platformer |
| Single canvas for everything | Simpler initial code | Performance ceiling, can't optimize | Only if game is very simple |
| Skip audio initialization pattern | Less code upfront | Silent game on first load | Never |
| Using `setInterval` for game loop | Simpler than rAF | Tab unfocus issues, timing problems | Never |

---

## Integration Gotchas

Common mistakes when connecting to external services (minimal for this project, but relevant for audio/assets).

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Asset loading | Loading sequentially, blocking game start | Parallel load with progress indicator |
| Audio files | Large uncompressed files | Compressed audio sprites, 22kHz sample rate for authenticity |
| Font rendering | Using web fonts that don't pixel-align | Bitmap fonts at original resolution |
| Tilemap data | Hard-coding level data | JSON tilemap loaded asynchronously |

---

## Performance Traps

Patterns that work at small scale but fail as usage grows.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Checking all entities for collision | Low FPS on busy screens | Spatial partitioning (grid-based for tilemaps) | >50 active entities |
| Creating new objects in game loop | GC pauses causing stutter | Object pooling for bullets/particles | After 30+ seconds of play |
| Drawing full tilemap every frame | Frame drops during scroll | Pre-render to offscreen canvas | Tilemaps larger than 2 screens |
| Using `shadowBlur` on canvas | Massive performance hit | Pre-render shadows to sprite sheet | Any use at all |
| Floating point coordinates | Sub-pixel jitter, collision bugs | Integer coordinates, floor before render | From the start |

---

## UX Pitfalls

Common user experience mistakes specific to retro game recreation.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No user interaction before audio | Silent game, confused users | Title screen with "Click to Start" |
| No keyboard focus indicator | Users don't know game has focus | Border glow or visual when focused |
| Missing control instructions | Players don't know how to play | In-game control hints or title screen |
| No pause functionality | Can't answer phone/door | Pause on Escape, pause on tab blur |
| Full-screen without escape | Users feel trapped | Escape exits fullscreen, instructions shown |
| No volume control | Too loud/quiet for user | Simple mute toggle at minimum |
| Breaking browser back button | Navigation confusion | Warn before leaving or handle history |

---

## "Looks Done But Isn't" Checklist

Things that appear complete but are missing critical pieces.

- [ ] **Rendering:** Tested on non-integer DPI displays (125%, 150% scaling) - verify pixel crispness
- [ ] **Audio:** Tested on fresh browser tab without prior clicks - verify sound plays
- [ ] **Input:** Tested with gamepad connected - verify no interference
- [ ] **Movement:** Compared frame-by-frame with original game video - verify timing matches
- [ ] **Collision:** Tested at corners and edges of all platforms - verify no clipping
- [ ] **Physics:** Tested on 144Hz monitor - verify behavior matches 60Hz
- [ ] **Performance:** Tested on low-end device (old laptop/phone) - verify 60fps maintained
- [ ] **Focus:** Tested clicking outside canvas then back - verify input still works
- [ ] **Tabs:** Tested switching tabs and back - verify game pauses/resumes correctly
- [ ] **Mobile:** Tested on iOS Safari - verify audio and touch input work

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Blurry rendering | LOW | Add CSS and canvas properties, may need to regenerate assets at correct resolution |
| Non-integer scaling | LOW | Recalculate scale factor, add letterboxing, test all resolutions |
| Variable timestep physics | HIGH | Rewrite game loop, audit all physics code, retest all movement |
| Modern easing added | MEDIUM | Audit all movement code, remove lerp/smoothing, retest feel |
| Audio autoplay issues | LOW | Add AudioContext resume pattern, add user interaction gate |
| Event-based input | MEDIUM | Refactor to polling pattern, update all input-dependent code |
| Screen-space collision | HIGH | Convert all collision to game space, retest everything |
| Full canvas redraw | HIGH | Redesign with layered canvases, may need significant refactor |

---

## Pitfall-to-Phase Mapping

How roadmap phases should address these pitfalls.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Blurry pixels | Phase 1: Rendering Setup | Visual comparison with reference screenshots |
| Non-integer scaling | Phase 1: Rendering Setup | Test on multiple DPIs, zoom levels |
| Variable timestep | Phase 2: Game Loop | Physics test: consistent jump height over 100 jumps |
| Modern easing | Phase 2-3: Movement/Physics | Frame-by-frame video comparison with original |
| Audio autoplay | Phase 4: Audio Integration | Fresh tab test, mobile device test |
| Input lag | Phase 2: Input System | Input latency measurement, subjective feel test |
| Scaled collision | Phase 3: Collision System | Collision visualization overlay at multiple scales |
| Canvas performance | Phase 1: Rendering Architecture | 60fps on target low-end device |

---

## Authenticity-Specific Warnings

Issues unique to recreating a 1984 C64 game authentically.

### Color Palette Drift
**Issue:** Modern tools export sprites with incorrect colors, web-safe colors, or gamma-corrected colors.
**Prevention:** Use exact C64 palette hex values, disable color management in image editors.

### Sprite Flicker Emulation (Consider Carefully)
**Issue:** Original C64 had sprite multiplexing limits causing flicker.
**Prevention:** Decide upfront whether to emulate this limitation or not. Don't add it inconsistently.

### Sound Timing
**Issue:** C64 SID chip had specific timing characteristics. Modern audio has sub-millisecond precision.
**Prevention:** Quantize sound triggers to frame boundaries (16.67ms increments).

### Screen Transitions
**Issue:** Modern games fade; C64 games had instant screen changes or scroll effects.
**Prevention:** Document which transition effects the original used and replicate exactly.

### Frame Rate Authenticity
**Issue:** PAL C64 ran at 50Hz, NTSC at 60Hz. Physics was tied to this.
**Prevention:** Choose one (60Hz common for international audience) and stick to it.

---

## Sources

- MDN: Canvas imageSmoothingEnabled - https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled
- MDN: CSS image-rendering - https://developer.mozilla.org/en-US/docs/Web/CSS/image-rendering
- MDN: Game Loop Anatomy - https://developer.mozilla.org/en-US/docs/Games/Anatomy
- MDN: Web Audio API Best Practices - https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices
- MDN: Audio for Web Games - https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games
- MDN: 2D Collision Detection - https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection
- MDN: Gamepad API - https://developer.mozilla.org/en-US/docs/Games/Techniques/Controls_Gamepad_API
- MDN: Tilemaps - https://developer.mozilla.org/en-US/docs/Games/Techniques/Tilemaps
- MDN: KeyboardEvent - https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent
- MDN: Crisp Pixel Art Look - https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look
- Gaffer on Games: Fix Your Timestep - https://gafferongames.com/post/fix_your_timestep/
- web.dev: Canvas Performance - https://web.dev/articles/canvas-performance

---
*Pitfalls research for: HTML5 Retro Platformer Recreation*
*Researched: 2026-01-24*
