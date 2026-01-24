# Phase 1: Core Engine + Pixel-Perfect Rendering - Research

**Researched:** 2026-01-24
**Domain:** HTML5 Canvas 2D, Fixed Timestep Game Loop, Keyboard Input Handling
**Confidence:** HIGH

## Summary

Phase 1 establishes the visual and timing foundation for the entire game. The core challenge is achieving pixel-perfect rendering at 320x200 native resolution upscaled to 1024x768 display resolution without any blurring or smoothing artifacts. This requires a dual-canvas approach where all game logic operates at native resolution, with final output scaled using nearest-neighbor interpolation.

The game loop must use a fixed timestep pattern (60Hz physics updates) to match C64-era deterministic behavior. Keyboard input requires a polling-based approach rather than event-driven handling to avoid input lag. All coordinates must remain integer-based to prevent sub-pixel anti-aliasing.

**Primary recommendation:** Render to 320x200 offscreen canvas, scale to 960x600 (3x integer scale) with letterboxing, disable all smoothing at both canvas and CSS levels.

## Standard Stack

The established libraries/tools for this phase:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| TypeScript | 5.x | Type safety for game constants | Catches physics bugs at compile time |
| HTML5 Canvas 2D | Native | All rendering | Direct pixel control with `imageSmoothingEnabled` |
| Vite | 7.x | Build tooling | Sub-second HMR, zero-config TypeScript |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None | - | No frameworks needed | Phase 1 is vanilla only |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| TypeScript | JavaScript | Acceptable if type safety is a barrier |
| Canvas 2D | WebGL | Overkill for 320x200; Canvas 2D is optimal |
| Vite | esbuild direct | Vite adds HMR convenience |

**Installation:**
```bash
npm create vite@latest snoopy-game -- --template vanilla-ts
cd snoopy-game
npm install
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── main.ts              # Entry point, game initialization
├── engine/
│   ├── GameLoop.ts      # Fixed timestep with requestAnimationFrame
│   ├── Input.ts         # Keyboard polling state tracker
│   └── Renderer.ts      # Dual-canvas setup and scaling
├── constants.ts         # Screen dimensions, colors, timing
└── types.ts             # TypeScript interfaces
public/
└── index.html           # Single canvas element
```

### Pattern 1: Dual-Canvas Pixel-Perfect Rendering

**What:** Render all game content to a small offscreen canvas at native resolution (320x200), then scale to display canvas using nearest-neighbor interpolation.

**When to use:** Any retro game requiring crisp pixel art at modern resolutions.

**Example:**
```typescript
// Source: MDN Canvas Optimization + imageSmoothingEnabled docs
// Native resolution canvas (offscreen)
const gameCanvas = document.createElement('canvas');
gameCanvas.width = 320;
gameCanvas.height = 200;
const gameCtx = gameCanvas.getContext('2d', { alpha: false })!;

// Display canvas (visible, scaled)
const displayCanvas = document.getElementById('display') as HTMLCanvasElement;
displayCanvas.width = 960;   // 3x integer scale
displayCanvas.height = 600;  // 3x integer scale
const displayCtx = displayCanvas.getContext('2d')!;

// CRITICAL: Disable smoothing for pixel-perfect upscaling
displayCtx.imageSmoothingEnabled = false;

function render() {
  // All game drawing at 320x200
  gameCtx.fillStyle = '#70A4B2';  // C64 cyan
  gameCtx.fillRect(0, 0, 320, 200);

  // Draw top bar
  gameCtx.fillStyle = '#000000';
  gameCtx.fillRect(0, 0, 320, 15);  // ~30px at display scale

  // Scale up to display (pixel-perfect)
  displayCtx.drawImage(gameCanvas, 0, 0, 960, 600);
}
```

### Pattern 2: Fixed Timestep Game Loop with Accumulator

**What:** Decouple physics updates from rendering. Physics runs at fixed intervals (60Hz), rendering happens as fast as possible.

**When to use:** Any game requiring consistent physics across different hardware/framerates.

**Example:**
```typescript
// Source: Gaffer on Games "Fix Your Timestep" + MDN Games Anatomy
const PHYSICS_DT = 1000 / 60;  // 16.67ms = 60Hz
let accumulator = 0;
let lastTime = 0;

function gameLoop(currentTime: number) {
  const frameTime = currentTime - lastTime;
  lastTime = currentTime;
  accumulator += frameTime;

  // Cap accumulator to prevent spiral of death
  if (accumulator > 200) accumulator = 200;

  // Fixed timestep physics updates
  while (accumulator >= PHYSICS_DT) {
    update(PHYSICS_DT);
    accumulator -= PHYSICS_DT;
  }

  render();
  requestAnimationFrame(gameLoop);
}

// Start loop
lastTime = performance.now();
requestAnimationFrame(gameLoop);
```

### Pattern 3: Keyboard Input Polling

**What:** Track key states via event listeners, poll state in game loop rather than reacting to events directly.

**When to use:** Any game requiring responsive, lag-free input.

**Example:**
```typescript
// Source: MDN KeyboardEvent.code documentation
const keys: Record<string, boolean> = {};

document.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  e.preventDefault();  // Prevent browser shortcuts
});

document.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Use e.code for physical key position (WASD works on all layouts)
function pollInput() {
  return {
    left: keys['ArrowLeft'] || keys['KeyA'],
    right: keys['ArrowRight'] || keys['KeyD'],
    jump: keys['ArrowUp'] || keys['Space'] || keys['KeyW']
  };
}
```

### Anti-Patterns to Avoid
- **Non-integer scaling:** 320x200 to 1024x768 is 3.2x - causes uneven pixels. Use 3x (960x600) with letterboxing.
- **CSS-only scaling without canvas property:** Must set BOTH `imageSmoothingEnabled = false` AND `image-rendering: pixelated`.
- **Variable timestep physics:** Using `deltaTime * velocity` causes framerate-dependent behavior.
- **Event-driven input:** Reacting directly to keydown events introduces lag and causes key repeat issues.
- **Sub-pixel coordinates:** Always `Math.floor()` positions before rendering to avoid anti-aliasing.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Game loop timing | Custom setInterval | requestAnimationFrame + accumulator | rAF syncs to monitor refresh, setInterval drifts |
| High-res timestamps | Date.now() | performance.now() | Date.now() is millisecond precision, affected by system clock |
| Pixel scaling | CSS transform alone | Canvas imageSmoothingEnabled + CSS | Both layers need smoothing disabled |
| Key state tracking | Direct event handling | Polling pattern | Avoids repeat delay, ensures frame-aligned input |

**Key insight:** The fixed timestep accumulator pattern is the standard solution for deterministic physics. Do not attempt variable timestep with delta interpolation for a retro recreation.

## Common Pitfalls

### Pitfall 1: Blurry Pixels from Interpolation
**What goes wrong:** Sprites appear soft and fuzzy instead of having sharp, blocky pixels.
**Why it happens:** Both canvas and CSS default to bilinear interpolation. Developers often fix one but not the other.
**How to avoid:** Apply BOTH fixes at initialization:
```typescript
// Canvas context
ctx.imageSmoothingEnabled = false;
```
```css
canvas {
  image-rendering: pixelated;
  image-rendering: crisp-edges; /* Fallback */
}
```
**Warning signs:** Tile borders blend together, colors look washed out at edges.

### Pitfall 2: Uneven Pixel Sizes from Non-Integer Scale
**What goes wrong:** Some pixels appear larger than others, creating wobbling grid effect during movement.
**Why it happens:** 1024x768 / 320x200 = 3.2x scale. Non-integer scaling means browser rounds differently per pixel.
**How to avoid:** Use integer scale (3x = 960x600), center with letterboxing:
```typescript
const scale = 3;
const displayWidth = 320 * scale;   // 960
const displayHeight = 200 * scale;  // 600
// Center canvas, fill remaining with black
```
**Warning signs:** Vertical lines shimmer, grid looks inconsistent on different monitors.

### Pitfall 3: Variable Physics on Different Monitors
**What goes wrong:** Jump heights vary, movement feels different on 60Hz vs 144Hz monitors.
**Why it happens:** Using requestAnimationFrame callback rate directly as physics timestep.
**How to avoid:** Fixed timestep accumulator pattern (see Pattern 2 above).
**Warning signs:** Physics feels "smoother" than original, collision detection inconsistent.

### Pitfall 4: Input Lag from Event-Based Handling
**What goes wrong:** Controls feel sluggish, key holds cause stutter-stepping.
**Why it happens:** Browser event loop latency, `repeat` property fires at browser-controlled intervals.
**How to avoid:** Poll key state in game loop (see Pattern 3 above). Use `e.code` not `e.key`.
**Warning signs:** Key presses register late, different feel than keyboard test utilities.

### Pitfall 5: Frame Drops from Unoptimized Canvas
**What goes wrong:** Performance drops, especially on lower-end devices.
**Why it happens:** Redrawing everything every frame, not using `alpha: false` optimization.
**How to avoid:**
```typescript
const ctx = canvas.getContext('2d', { alpha: false });  // Faster compositing
```
Also use integer coordinates:
```typescript
ctx.drawImage(sprite, Math.floor(x), Math.floor(y), w, h);
```
**Warning signs:** Frame time spikes in profiler, inconsistent FPS counter.

## Code Examples

Verified patterns from official sources:

### Complete Canvas Initialization
```typescript
// Source: MDN imageSmoothingEnabled + Canvas Optimization
const GAME_WIDTH = 320;
const GAME_HEIGHT = 200;
const SCALE = 3;
const DISPLAY_WIDTH = GAME_WIDTH * SCALE;   // 960
const DISPLAY_HEIGHT = GAME_HEIGHT * SCALE; // 600

// Offscreen game canvas
const gameCanvas = document.createElement('canvas');
gameCanvas.width = GAME_WIDTH;
gameCanvas.height = GAME_HEIGHT;
const gameCtx = gameCanvas.getContext('2d', { alpha: false })!;

// Visible display canvas
const displayCanvas = document.getElementById('game') as HTMLCanvasElement;
displayCanvas.width = DISPLAY_WIDTH;
displayCanvas.height = DISPLAY_HEIGHT;
const displayCtx = displayCanvas.getContext('2d')!;
displayCtx.imageSmoothingEnabled = false;
```

### CSS for Pixel-Perfect Display
```css
/* Source: MDN image-rendering */
#game {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  background: #000;
}

.game-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #000;
}
```

### C64 Color Constants
```typescript
// Source: Game Report specification
const C64_COLORS = {
  BACKGROUND: '#70A4B2',  // Cyan
  FLOOR: '#A8E72E',       // Light green
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  HAZARD_RED: '#880000',
  HAZARD_PURPLE: '#8B3F96'
} as const;
```

### Screen Dimensions
```typescript
// Source: Game Report specification
const SCREEN = {
  GAME_WIDTH: 320,
  GAME_HEIGHT: 200,
  GROUND_Y: 160,         // Floor pixel Y coordinate
  TOP_BAR_HEIGHT: 15,    // ~30px at display scale
  SCALE: 3,
  DISPLAY_WIDTH: 960,
  DISPLAY_HEIGHT: 600
} as const;
```

### FPS Counter for Verification
```typescript
// For success criteria: "Game loop runs at stable 60fps"
let frameCount = 0;
let lastFpsTime = 0;
let currentFps = 0;

function updateFps(currentTime: number) {
  frameCount++;
  if (currentTime - lastFpsTime >= 1000) {
    currentFps = frameCount;
    frameCount = 0;
    lastFpsTime = currentTime;
  }
}

function renderFps(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '8px monospace';
  ctx.fillText(`FPS: ${currentFps}`, 280, 10);
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| mozImageSmoothingEnabled | imageSmoothingEnabled | April 2017 | Unprefixed, baseline across all browsers |
| crisp-edges only | pixelated preferred | January 2020 | Better support for pixel art upscaling |
| setInterval game loop | requestAnimationFrame | 2011+ | Syncs to display refresh, better perf |
| Date.now() timing | performance.now() | Long established | Microsecond precision, monotonic |

**Deprecated/outdated:**
- `mozImageSmoothingEnabled`, `webkitImageSmoothingEnabled` - use unprefixed version
- `image-rendering: optimizeSpeed` - use `pixelated` instead

## Open Questions

Things that couldn't be fully resolved:

1. **Exact aspect ratio handling for 1024x768 requirement**
   - What we know: Integer scaling (3x) yields 960x600, not 1024x768
   - What's unclear: Whether requirement allows letterboxing or demands stretching
   - Recommendation: Use 960x600 centered with black letterbox bars (maintains pixel integrity)

2. **Browser tab visibility handling**
   - What we know: requestAnimationFrame pauses when tab is hidden
   - What's unclear: Whether game should pause or attempt to catch up
   - Recommendation: Pause game state when tab loses focus (matches expected retro behavior)

## Sources

### Primary (HIGH confidence)
- MDN: imageSmoothingEnabled - https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled (baseline since April 2017)
- MDN: image-rendering CSS - https://developer.mozilla.org/en-US/docs/Web/CSS/image-rendering (baseline since January 2020)
- MDN: Anatomy of a Web Game - https://developer.mozilla.org/en-US/docs/Games/Anatomy (fixed timestep pattern)
- MDN: Canvas Optimization - https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas (alpha: false, integer coords)
- MDN: KeyboardEvent.code - https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code (physical key mapping)
- Gaffer on Games: Fix Your Timestep - https://gafferongames.com/post/fix_your_timestep/ (accumulator pattern)

### Secondary (MEDIUM confidence)
- Game Report (project docs) - Physics constants, screen dimensions, color palette

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Vanilla Canvas 2D is well-documented, established approach
- Architecture: HIGH - Fixed timestep and dual-canvas patterns are industry standard
- Pitfalls: HIGH - All sourced from MDN documentation and established game dev resources

**Research date:** 2026-01-24
**Valid until:** 60+ days (stable APIs, no fast-moving dependencies)
