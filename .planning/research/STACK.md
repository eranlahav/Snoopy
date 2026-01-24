# Stack Research

**Domain:** HTML5 Retro Platformer Game (C64 Recreation)
**Researched:** 2026-01-24
**Confidence:** HIGH

## Executive Summary

For a faithful C64 game recreation with pixel-perfect rendering and chiptune audio, the recommended stack is **vanilla JavaScript/TypeScript with HTML5 Canvas** rather than a game framework. This project's requirements are narrowly scoped, the physics are simple, and game frameworks add unnecessary complexity for a fixed-resolution, single-screen platformer. The project has detailed technical specifications and level data already — the implementation is straightforward enough that framework overhead provides negative value.

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| TypeScript | 5.x | Game logic, type safety | Catches physics bugs at compile time; 80s-accurate constants benefit from strict typing; better IDE support for complex level data structures |
| HTML5 Canvas 2D | Native | Rendering | Direct pixel manipulation required for C64 palette; `imageSmoothingEnabled: false` essential for crisp upscaling; no WebGL needed for 320x200 source |
| Web Audio API | Native | Sound generation | Built-in oscillators for chiptune synthesis; OscillatorNode supports square/triangle waves for 8-bit sounds; no library needed |
| Vite | 7.x | Build tooling | Sub-second hot reload during development; handles TypeScript compilation; 10-100x faster than webpack; zero-config for simple projects |

**Confidence: HIGH** — All technologies verified via official documentation (MDN for Web APIs, Vite 7.3.1 confirmed).

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| jsfxr | latest | Retro sound effects | Generate jump/death/walk sounds; use presets (`jump`, `hitHurt`, `pickupCoin`) or export from sfxr.me; lighter than full audio library |
| None (vanilla) | — | Physics/collision | Project has exact physics constants (GRAVITY=0.8, JUMP_FORCE=-10); custom AABB collision is 20 lines of code; frameworks add nothing |
| None (vanilla) | — | Game loop | `requestAnimationFrame` with fixed timestep; simple accumulator pattern; frameworks overkill for single-screen game |

**Confidence: HIGH** — jsfxr verified via GitHub (chr15m/jsfxr), provides preset-based generation matching project's audio requirements.

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Aseprite | Pixel art / sprite creation | Industry standard for game pixel art; exports sprite sheets with JSON metadata; $20 one-time purchase |
| Piskel (free alternative) | Pixel art / sprite creation | Free browser-based tool; exports PNG sprite sheets; sufficient for 24x21px Snoopy sprites |
| BeepBox | Chiptune music creation | Free browser-based tracker; exports audio loops; suitable for "The Entertainer" recreation |
| sfxr.me | Sound effect generation | Free browser tool; generates 8-bit sound presets; exports WAV or JSON for jsfxr |

**Confidence: HIGH** — All tools verified via official websites.

## Installation

```bash
# Initialize project
npm create vite@latest snoopy-game -- --template vanilla-ts
cd snoopy-game

# Core dependencies (minimal)
npm install jsfxr

# Dev dependencies
npm install -D typescript @types/node
```

**Total production dependencies: 1 (jsfxr)**
**Bundle size estimate: < 50KB including game assets**

## Architecture Decision: Why Vanilla Over Frameworks

### Phaser 3 (v3.90.0) — NOT RECOMMENDED

| Factor | Assessment |
|--------|------------|
| **Size** | 1MB+ minified; 20x larger than needed |
| **Learning curve** | Significant; Scene system, GameObjects, Physics systems add complexity |
| **Physics** | Arcade Physics too advanced; Matter.js completely wrong for "stiff" C64 physics |
| **Value-add** | Zero — project needs: fixed timestep, AABB collision, sprite drawing. All trivial in vanilla |
| **Documentation** | Excellent (docs.phaser.io, 2000+ examples) but irrelevant for this scope |

**Why not:** Phaser's physics systems fight against C64-style controls. The project explicitly requires "no air control, fixed jump arcs" — implementing this means *disabling* Phaser features, not using them.

### PixiJS (v8.15.0) — NOT RECOMMENDED

| Factor | Assessment |
|--------|------------|
| **Size** | 300KB+ minified |
| **Purpose** | WebGL 2D rendering engine — optimized for complex scenes with thousands of sprites |
| **Value-add** | None — we render ~10 sprites at 320x200, upscaled. Canvas 2D is faster for this |
| **Complexity** | Texture management, render loops, display object hierarchy all add overhead |

**Why not:** PixiJS optimizes for performance at scale. A single-screen platformer with <20 objects doesn't need WebGL batching. Canvas 2D with `imageSmoothingEnabled: false` is the correct tool.

### Kontra.js (v10.0.2) — VIABLE ALTERNATIVE

| Factor | Assessment |
|--------|------------|
| **Size** | 7KB gzipped — minimal overhead |
| **Purpose** | Micro-library for js13k games; similar constraints to this project |
| **Value-add** | Game loop, sprite handling, keyboard input — conveniences without physics opinions |
| **Tradeoff** | Learning a mini-API vs writing ~100 lines of vanilla code |

**Verdict:** Reasonable choice if developer prefers a thin abstraction. However, for a project with existing pseudo-code and physics constants, vanilla code maps more directly to the spec.

### Excalibur.js (v0.32.0) — NOT RECOMMENDED

| Factor | Assessment |
|--------|------------|
| **Size** | Large TypeScript framework |
| **Stability** | Still v0.x; breaking changes expected |
| **Value-add** | Actor system, scenes, collision — more than needed |

**Why not:** Pre-1.0 stability and larger abstraction than warranted.

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **Phaser 3** | Physics systems wrong for C64-style controls; 1MB bundle for 20KB project | Vanilla Canvas 2D |
| **PixiJS** | WebGL overhead for <20 sprites; no pixel-perfect collision helpers | Vanilla Canvas 2D |
| **Howler.js** | 25KB library for what jsfxr (7KB) and Web Audio API handle natively | jsfxr + Web Audio API |
| **Tone.js** | Full DAW-style synthesis; massive overkill for beeps and boops | Web Audio OscillatorNode |
| **React/Vue for game UI** | DOM manipulation for HUD adds latency; Canvas text rendering is simpler | Canvas 2D `fillText()` |
| **Webpack** | Slow; complex config; provides nothing Vite doesn't handle faster | Vite |
| **CSS image-rendering: pixelated** | Browser-dependent; Canvas `imageSmoothingEnabled` is more reliable | Canvas API property |

## Pixel-Perfect Rendering Implementation

### The Challenge
Original resolution (320x200) must scale to 1024x768 (approximately 3.2x) without blurring sprites.

### The Solution

```typescript
// Create off-screen canvas at native C64 resolution
const gameCanvas = document.createElement('canvas');
gameCanvas.width = 320;
gameCanvas.height = 200;
const gameCtx = gameCanvas.getContext('2d')!;

// Display canvas at target resolution
const displayCanvas = document.getElementById('display') as HTMLCanvasElement;
displayCanvas.width = 1024;
displayCanvas.height = 640; // Maintains 320x200 aspect (3.2x scale)
const displayCtx = displayCanvas.getContext('2d')!;

// CRITICAL: Disable smoothing for pixel-perfect upscaling
displayCtx.imageSmoothingEnabled = false;

// Game loop: draw at native res, then scale up
function render() {
  // All game rendering happens on gameCanvas at 320x200
  renderGame(gameCtx);

  // Scale up to display canvas (pixel-perfect)
  displayCtx.drawImage(gameCanvas, 0, 0, 1024, 640);
}
```

**Confidence: HIGH** — `imageSmoothingEnabled` verified in MDN documentation as baseline feature since April 2017.

### C64 Color Palette (16 colors)

```typescript
const C64_PALETTE = {
  BLACK:       '#000000',
  WHITE:       '#FFFFFF',
  RED:         '#880000',
  CYAN:        '#AAFFEE',
  PURPLE:      '#CC44CC',
  GREEN:       '#00CC55',
  BLUE:        '#0000AA',
  YELLOW:      '#EEEE77',
  ORANGE:      '#DD8855',
  BROWN:       '#664400',
  LIGHT_RED:   '#FF7777',
  DARK_GREY:   '#333333',
  GREY:        '#777777',
  LIGHT_GREEN: '#AAFF66',
  LIGHT_BLUE:  '#0088FF',
  LIGHT_GREY:  '#BBBBBB'
} as const;

// Project-specific colors from Game Report
const BACKGROUND = '#70A4B2';  // Cyan variant
const FLOOR      = '#A8E72E';  // Light green
const HAZARD_RED = '#880000';
const HAZARD_PURPLE = '#8B3F96';
```

## Chiptune Audio Implementation

### Sound Effects (jsfxr)

```typescript
import { sfxr } from 'jsfxr';

// Jump sound: triangle wave, pitch slide 400Hz -> 800Hz
const jumpSound = sfxr.toAudio({
  waveType: 2, // Triangle
  startFrequency: 0.3,
  slide: 0.3,
  decayTime: 0.2
});

// Or use presets for quick prototyping
const coinSound = sfxr.toAudio(sfxr.generate('pickupCoin'));
const hurtSound = sfxr.toAudio(sfxr.generate('hitHurt'));

function playJump() {
  jumpSound.currentTime = 0;
  jumpSound.play();
}
```

**Confidence: HIGH** — jsfxr API verified via official GitHub repository documentation.

### Background Music (Web Audio API)

For "The Entertainer" recreation, use Web Audio API directly or pre-rendered audio:

```typescript
// Option 1: Load pre-rendered chiptune from BeepBox export
const music = new Audio('entertainer-chiptune.mp3');
music.loop = true;

// Option 2: Procedural playback (advanced)
const audioCtx = new AudioContext();

function playNote(frequency: number, duration: number, startTime: number) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'square'; // 8-bit sound
  osc.frequency.value = frequency;

  gain.gain.setValueAtTime(0.3, startTime);
  gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

  osc.connect(gain).connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}
```

**Recommendation:** Create "The Entertainer" in BeepBox, export as audio file. Procedural music is complex and the project scope doesn't justify it.

## Game Loop Pattern

```typescript
const FIXED_TIMESTEP = 1000 / 60; // 60 FPS
let accumulator = 0;
let lastTime = 0;

function gameLoop(currentTime: number) {
  const deltaTime = currentTime - lastTime;
  lastTime = currentTime;
  accumulator += deltaTime;

  // Fixed timestep physics (like C64's predictable timing)
  while (accumulator >= FIXED_TIMESTEP) {
    updatePhysics();
    updateEntities();
    checkCollisions();
    accumulator -= FIXED_TIMESTEP;
  }

  render();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
```

**Why fixed timestep:** C64 games ran at fixed frame rates. Variable timestep would make physics feel different. Fixed timestep ensures the jump arc is always the same, matching the original.

## Collision Detection (AABB)

```typescript
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function collides(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

// For pixel-perfect collision (matching C64 behavior)
function pixelCollision(
  spriteA: ImageData, posA: {x: number, y: number},
  spriteB: ImageData, posB: {x: number, y: number}
): boolean {
  // Calculate overlap region
  const left = Math.max(posA.x, posB.x);
  const right = Math.min(posA.x + spriteA.width, posB.x + spriteB.width);
  const top = Math.max(posA.y, posB.y);
  const bottom = Math.min(posA.y + spriteA.height, posB.y + spriteB.height);

  // Check each pixel in overlap
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const alphaA = spriteA.data[((y - posA.y) * spriteA.width + (x - posA.x)) * 4 + 3];
      const alphaB = spriteB.data[((y - posB.y) * spriteB.width + (x - posB.x)) * 4 + 3];
      if (alphaA > 0 && alphaB > 0) return true;
    }
  }
  return false;
}
```

**Note:** The Game Report specifies "pixel-perfect collision." For performance, use AABB for broad phase, pixel collision for narrow phase only when AABB overlap detected.

## Project Structure

```
snoopy-game/
├── src/
│   ├── main.ts              # Entry point, game loop
│   ├── game/
│   │   ├── constants.ts     # Physics values, C64 palette, timing
│   │   ├── input.ts         # Keyboard handling
│   │   ├── physics.ts       # Gravity, collision, movement
│   │   ├── renderer.ts      # Canvas drawing, sprite rendering
│   │   └── audio.ts         # Sound effects, music control
│   ├── entities/
│   │   ├── snoopy.ts        # Player character
│   │   ├── platform.ts      # Floor, walls
│   │   ├── hazards.ts       # Spikes, lasers, falling objects
│   │   └── elevator.ts      # Moving platform logic
│   ├── levels/
│   │   ├── loader.ts        # JSON level parser
│   │   └── data.json        # All 20 level definitions
│   └── types/
│       └── index.ts         # TypeScript interfaces
├── public/
│   ├── sprites/             # PNG sprite sheets
│   ├── audio/               # Music and sound files
│   └── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Version Compatibility

| Package | Version | Compatible With | Notes |
|---------|---------|-----------------|-------|
| TypeScript | 5.x | Vite 7.x | Native support in Vite |
| jsfxr | latest | All browsers | Uses Web Audio API internally |
| Vite | 7.x | Node 18+ | Requires modern Node |

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| TypeScript | JavaScript | If TypeScript setup is a barrier; JS works fine for small projects |
| Vite | esbuild direct | If you want even simpler setup; Vite adds HMR convenience |
| jsfxr | Web Audio direct | If you need custom waveforms beyond presets; more control, more code |
| Aseprite | LibreSprite | If cost is a factor; LibreSprite is free, open-source fork |
| BeepBox | FamiTracker | If you want authentic NES sound; BeepBox is simpler for web export |

## Sources

- **PixiJS v8.15.0** — https://pixijs.com/ (January 2026 release confirmed)
- **Phaser v3.90.0** — https://github.com/photonstorm/phaser (May 2025 release confirmed)
- **Vite v7.3.1** — https://vite.dev/ (current stable confirmed)
- **jsfxr** — https://github.com/chr15m/jsfxr (public domain, actively used)
- **Web Audio API** — https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API (MDN reference)
- **Canvas imageSmoothingEnabled** — https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/imageSmoothingEnabled (MDN reference)
- **Aseprite** — https://www.aseprite.org/ (pixel art tool)
- **Piskel** — https://www.piskelapp.com/ (free alternative)
- **BeepBox** — https://www.beepbox.co/ (chiptune music creator)
- **sfxr.me** — https://sfxr.me/ (sound effect generator)
- **Kontra.js v10.0.2** — https://github.com/straker/kontra (micro-library option)
- **Excalibur.js v0.32.0** — https://github.com/excaliburjs/Excalibur (TypeScript game engine)

---
*Stack research for: HTML5 Retro Platformer Game (C64 Recreation)*
*Researched: 2026-01-24*
