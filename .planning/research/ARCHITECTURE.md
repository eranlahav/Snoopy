# Architecture Research

**Domain:** HTML5 Canvas Retro Platformer Game
**Researched:** 2026-01-24
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
+-------------------------------------------------------------------------+
|                            PRESENTATION LAYER                            |
+-------------------------------------------------------------------------+
|  +---------------+  +---------------+  +---------------+                |
|  |    Canvas     |  |   UI Overlay  |  |    Audio      |                |
|  |   Renderer    |  |   (Score/HUD) |  |   Manager     |                |
|  +-------+-------+  +-------+-------+  +-------+-------+                |
|          |                  |                  |                         |
+----------+------------------+------------------+-------------------------+
|                            GAME ENGINE LAYER                             |
+-------------------------------------------------------------------------+
|  +-----------+  +-----------+  +-----------+  +-----------+             |
|  |   Game    |  |   State   |  |   Input   |  |   Asset   |             |
|  |   Loop    |  |  Manager  |  |  Handler  |  |  Manager  |             |
|  +-----+-----+  +-----+-----+  +-----+-----+  +-----+-----+             |
|        |              |              |              |                    |
+--------+--------------+--------------+--------------+--------------------+
|                            SIMULATION LAYER                              |
+-------------------------------------------------------------------------+
|  +-----------+  +-----------+  +-----------+  +-----------+             |
|  |  Physics  |  | Collision |  |   Entity  |  |   Level   |             |
|  |   System  |  |   System  |  |   System  |  |  Manager  |             |
|  +-----------+  +-----------+  +-----------+  +-----------+             |
+-------------------------------------------------------------------------+
|                              DATA LAYER                                  |
|  +---------------+  +---------------+  +---------------+                |
|  |  Level Data   |  | Sprite Data   |  | Game Config   |                |
|  |    (JSON)     |  |  (Bitmasks)   |  |  (Constants)  |                |
|  +---------------+  +---------------+  +---------------+                |
+-------------------------------------------------------------------------+
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **Canvas Renderer** | Draw sprites, backgrounds, floor to canvas | CanvasRenderingContext2D with pre-rendered sprite ImageData |
| **UI Overlay** | Display score, lives, level name | Separate canvas layer or DOM overlay |
| **Audio Manager** | Play/pause music, trigger sound effects | Web Audio API with AudioContext and AudioBufferSourceNodes |
| **Game Loop** | Fixed timestep update cycle, requestAnimationFrame | 60fps render, fixed update rate (e.g., 50ms ticks) |
| **State Manager** | Track game state (title, playing, paused, game over) | Finite state machine with state transitions |
| **Input Handler** | Capture keyboard events, map to game actions | Event listeners with key state tracking |
| **Asset Manager** | Load and cache sprites, audio buffers | Async loading with Promise-based initialization |
| **Physics System** | Gravity, velocity, position updates | Fixed timestep integration with physics constants |
| **Collision System** | Detect player-hazard, player-floor collisions | AABB for performance, bitmask for pixel-perfect |
| **Entity System** | Manage player, hazards, platforms with behaviors | State machines for animated entities (elevator, laser) |
| **Level Manager** | Load level data, instantiate entities, track progression | JSON parsing with entity factory pattern |

## Recommended Project Structure

```
src/
├── index.html              # Single HTML entry point with canvas element
├── css/
│   └── game.css            # Canvas scaling, retro font imports
├── js/
│   ├── main.js             # Entry point, game initialization
│   ├── engine/             # Core game engine systems
│   │   ├── GameLoop.js     # Fixed timestep loop with requestAnimationFrame
│   │   ├── InputHandler.js # Keyboard event capture and state tracking
│   │   ├── StateManager.js # Game state machine (title/playing/paused/gameover)
│   │   └── AssetManager.js # Sprite and audio loading/caching
│   ├── systems/            # Game simulation systems
│   │   ├── Physics.js      # Gravity, velocity, position integration
│   │   ├── Collision.js    # AABB and pixel-perfect collision detection
│   │   ├── EntityManager.js# Entity creation, update, and lifecycle
│   │   └── LevelManager.js # Level loading, progression, loop-back
│   ├── entities/           # Entity definitions with behaviors
│   │   ├── Player.js       # Snoopy with state machine (idle/walk/jump/fall/dead)
│   │   ├── StaticHazard.js # Spikes, pillars, invisible blocks
│   │   ├── MovingHazard.js # Moving spikes, falling debris
│   │   ├── Platform.js     # Elevator, moving platforms
│   │   └── Laser.js        # Timed on/off laser beams
│   ├── rendering/          # Canvas rendering systems
│   │   ├── Renderer.js     # Main canvas drawing orchestration
│   │   ├── SpriteRenderer.js# Bitmask-to-canvas sprite drawing
│   │   └── Background.js   # Floor, background color, level-specific visuals
│   ├── audio/              # Audio system
│   │   ├── AudioManager.js # Web Audio API setup and control
│   │   ├── MusicPlayer.js  # Background music loop ("The Entertainer")
│   │   └── SoundEffects.js # Jump, walk, death sound triggers
│   └── data/               # Static game data
│       ├── levels.json     # All 20 level definitions
│       ├── sprites.js      # Bitmask arrays for sprites
│       └── constants.js    # Physics constants, colors, screen dimensions
└── assets/                 # Optional: pre-rendered sprites, audio files
    ├── audio/              # Chiptune music file (if not procedural)
    └── sprites/            # PNG sprites (if not bitmask-generated)
```

### Structure Rationale

- **engine/:** Core systems reusable across game types; separated from game-specific logic
- **systems/:** Simulation concerns (physics, collision) isolated from rendering and input
- **entities/:** Each entity type encapsulates its own state machine and behavior
- **rendering/:** Canvas operations isolated for potential optimization (layered canvases)
- **audio/:** Web Audio complexity contained; music and SFX separated
- **data/:** Static configuration enables level editing without code changes

## Architectural Patterns

### Pattern 1: Fixed Timestep Game Loop

**What:** Update game state at fixed intervals (e.g., every 16.67ms for 60Hz), render as fast as possible, accumulate leftover time for next frame.

**When to use:** Any game requiring consistent physics simulation across different hardware.

**Trade-offs:**
- Pros: Deterministic physics, consistent gameplay feel, handles frame drops gracefully
- Cons: More complex than simple update-every-frame, may need interpolation for smooth visuals

**Example:**
```javascript
// From MDN Anatomy of a Web Game
const TICK_LENGTH = 16.67; // 60 updates per second
let lastTick = performance.now();
let lag = 0;

function gameLoop(timestamp) {
  requestAnimationFrame(gameLoop);

  const elapsed = timestamp - lastTick;
  lastTick = timestamp;
  lag += elapsed;

  // Fixed timestep updates (may run multiple times per frame)
  while (lag >= TICK_LENGTH) {
    update(TICK_LENGTH);
    lag -= TICK_LENGTH;
  }

  // Render once per frame
  render(lag / TICK_LENGTH); // Pass interpolation factor
}
```

### Pattern 2: Player State Machine

**What:** Player character has discrete states (IDLE, WALK, JUMP, FALL, DEAD) with explicit transitions triggered by input or physics events.

**When to use:** When character has different behaviors and animations per state, and invalid state combinations must be prevented.

**Trade-offs:**
- Pros: Clear behavior boundaries, prevents bugs like "jumping while dead", easy to extend
- Cons: More code than simple conditionals for very simple characters

**Example:**
```javascript
class Player {
  constructor() {
    this.state = 'IDLE';
    this.x = 0;
    this.y = 0;
    this.velocityY = 0;
    this.isGrounded = true;
  }

  handleInput(input) {
    switch (this.state) {
      case 'IDLE':
        if (input.right || input.left) this.state = 'WALK';
        if (input.jump && this.isGrounded) {
          this.state = 'JUMP';
          this.velocityY = JUMP_FORCE;
          this.isGrounded = false;
        }
        break;
      case 'WALK':
        if (!input.right && !input.left) this.state = 'IDLE';
        if (input.jump && this.isGrounded) {
          this.state = 'JUMP';
          this.velocityY = JUMP_FORCE;
          this.isGrounded = false;
        }
        break;
      case 'JUMP':
        // No air control - cannot change direction mid-air
        if (this.velocityY > 0) this.state = 'FALL';
        break;
      case 'FALL':
        if (this.isGrounded) this.state = 'IDLE';
        break;
      case 'DEAD':
        // No input accepted while dead
        break;
    }
  }
}
```

### Pattern 3: Entity Factory from Level Data

**What:** Level JSON defines entity types and parameters; a factory function creates entity instances with appropriate behavior classes.

**When to use:** When levels are data-driven with multiple entity types having different behaviors.

**Trade-offs:**
- Pros: Levels editable without code changes, easy to add new entity types, clean separation of data and logic
- Cons: Indirection layer, type registration required

**Example:**
```javascript
// Entity factory
const entityFactories = {
  'MOVING_SPIKE': (data) => new MovingHazard(data.start_x, data.end_x, data.speed),
  'ELEVATOR': (data) => new Platform(data.x, data.y_start, data.y_end, data.trigger),
  'LASER_BEAM': (data) => new Laser(data.x, data.interval, data.active_duration),
  'PILLAR': (data) => new StaticHazard(data.x, data.height, data.from)
};

function loadLevel(levelData) {
  const entities = levelData.entities.map(entityDef => {
    const factory = entityFactories[entityDef.type];
    if (!factory) throw new Error(`Unknown entity type: ${entityDef.type}`);
    return factory(entityDef);
  });
  return { layout: levelData.layout, entities };
}
```

### Pattern 4: Layered Canvas Rendering

**What:** Use multiple stacked canvas elements for different update frequencies (static background, game layer, UI overlay).

**When to use:** When parts of the scene update at different rates and you want to avoid redrawing everything every frame.

**Trade-offs:**
- Pros: Performance optimization (don't redraw static elements), cleaner rendering code
- Cons: More DOM elements, z-index management, composite complexity

**Example:**
```html
<div id="game-container">
  <canvas id="background-layer"></canvas>  <!-- Redrawn on level change only -->
  <canvas id="game-layer"></canvas>        <!-- Redrawn every frame -->
  <canvas id="ui-layer"></canvas>          <!-- Redrawn on score/lives change -->
</div>
```

```css
#game-container { position: relative; }
#game-container canvas { position: absolute; top: 0; left: 0; }
#background-layer { z-index: 1; }
#game-layer { z-index: 2; }
#ui-layer { z-index: 3; }
```

## Data Flow

### Game Loop Data Flow

```
Input Events (Keyboard)
    |
    v
+-------------------+
|   Input Handler   |  Captures key states (left, right, jump pressed)
+-------------------+
    |
    v
+-------------------+
|   Player Update   |  State machine processes input, updates state
+-------------------+
    |
    v
+-------------------+
|  Physics Update   |  Apply gravity, integrate velocity to position
+-------------------+
    |
    v
+-------------------+
|  Entity Update    |  Moving hazards, elevators, lasers update positions/states
+-------------------+
    |
    v
+-------------------+
| Collision Check   |  Player vs floor, player vs hazards, player vs bounds
+-------------------+
    |
    v (collision events)
+-------------------+
|  Game State       |  Handle death, level completion, game over
+-------------------+
    |
    v
+-------------------+
|     Renderer      |  Draw current frame to canvas
+-------------------+
    |
    v
+-------------------+
|   Audio Manager   |  Trigger sounds based on events (jump, death, level complete)
+-------------------+
```

### Level Progression Data Flow

```
Level JSON Data
    |
    v
+-------------------+
|  Level Manager    |  Parse JSON, determine current level
+-------------------+
    |
    v
+-------------------+
|  Entity Factory   |  Create entity instances from level.entities array
+-------------------+
    |
    v
+-------------------+
|  Entity Manager   |  Hold active entities for update/render
+-------------------+
    |
    v
+-------------------+
|  Floor Generator  |  Convert layout array to floor collision data
+-------------------+
    |
    v
+-------------------+
|  Background Render|  Draw floor tiles, level name text
+-------------------+
```

### Key Data Flows

1. **Input to Player Movement:** Keyboard events captured by InputHandler, polled by Player.handleInput() each update tick, resulting in state changes and velocity modifications.

2. **Collision to Death:** CollisionSystem checks Player against hazard entities, on collision emits 'death' event, StateManager transitions to death sequence, AudioManager plays death sound, after delay LevelManager resets level.

3. **Level Completion:** Player.x exceeds SCREEN_WIDTH, LevelManager increments level (with loop-back at 20), speed multiplier increases if looped, new level loaded via Entity Factory.

## Build Order (Dependencies)

The following build order respects dependencies between systems. Each phase can be tested independently before moving to the next.

### Phase 1: Core Engine Foundation

**Build first - everything else depends on this.**

1. **Canvas Setup** - Basic HTML with canvas element, CSS for pixel-art scaling
2. **Game Loop** - requestAnimationFrame with fixed timestep (no game content yet)
3. **Input Handler** - Keyboard capture with key state tracking
4. **Constants** - Screen dimensions, colors, physics values

**Test:** Empty canvas updating at 60fps, input state logged to console.

### Phase 2: Player and Physics

**Requires Phase 1. Core gameplay feel established here.**

1. **Player Entity** - Position, velocity, state machine skeleton
2. **Physics System** - Gravity, velocity integration
3. **Basic Rendering** - Draw player rectangle (placeholder) to canvas

**Test:** Colored rectangle falls with gravity, responds to input.

### Phase 3: Collision and Floor

**Requires Phase 2. Player can now walk on ground.**

1. **Floor Collision** - Detect and resolve ground contact
2. **Sprite Rendering** - Bitmask-to-canvas for actual Snoopy sprite
3. **Player State Machine** - Full IDLE/WALK/JUMP/FALL/DEAD states

**Test:** Snoopy walks on floor, jumps with fixed arc, lands properly.

### Phase 4: Level System

**Requires Phase 3. Multiple levels become possible.**

1. **Level Data Structure** - JSON parsing for layout and entities
2. **Floor Generation** - Convert layout array to collision regions
3. **Level Manager** - Load level, track progression
4. **Background Rendering** - Floor tiles, background color

**Test:** Level 1 loads from JSON, player can fall in pit, reach right edge to complete.

### Phase 5: Entity System

**Requires Phase 4. All hazard types implemented.**

1. **Static Hazards** - Spikes, pillars (collision only)
2. **Moving Hazards** - Ping-pong movement pattern
3. **Interactive Platforms** - Elevator with state machine
4. **Timed Hazards** - Laser with on/off cycle
5. **Hazard Collision** - Player vs entity collision detection

**Test:** Levels 1-9 playable with all entity types working.

### Phase 6: Game State and UI

**Requires Phase 5. Complete game experience.**

1. **Game State Manager** - Title, playing, paused, game over states
2. **Lives System** - Track lives, handle game over
3. **Score Display** - UI overlay for score/lives
4. **Level Transitions** - Screen fade, level name display
5. **Death Sequence** - Flash, reset, continue music

**Test:** Full game loop: title screen, play through levels, die, game over, restart.

### Phase 7: Audio

**Can be built in parallel with Phase 5-6. Enhances experience.**

1. **AudioManager Setup** - Web Audio API AudioContext initialization
2. **Sound Effects** - Jump, walk, death sounds (procedural or loaded)
3. **Background Music** - "The Entertainer" loop (procedural or loaded)
4. **Audio State Sync** - Music continues through death, stops on pause

**Test:** All sounds trigger correctly, music loops seamlessly.

### Phase 8: Polish and All Levels

**Requires all previous phases.**

1. **All 20 Levels** - Complete level data for levels 1-20
2. **Loop-Back System** - Speed increase after level 20
3. **Special Level Effects** - Invisible hazards (L13), invisible player (L19), night mode (L20)
4. **Performance Optimization** - Canvas layering if needed, sprite caching

**Test:** Complete game playable, performance smooth at 60fps.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Single player (default) | Monolithic architecture is fine; all code in one bundle |
| Save/load feature | Add LocalStorage persistence for game state |
| Mobile support | Add touch input handler alongside keyboard; resize canvas responsively |
| Multiple games | Extract engine/ folder as reusable library |

### Scaling Priorities

1. **First optimization target:** Canvas rendering. If frame drops occur, implement layered canvases (static background, dynamic game layer). Pre-render sprites to ImageData once at load time.

2. **Second optimization target:** Collision detection. If many entities, use spatial partitioning (grid-based lookup) for broad-phase collision before pixel-perfect checks.

## Anti-Patterns

### Anti-Pattern 1: Frame-Rate Dependent Physics

**What people do:** Update position directly in render loop without fixed timestep (`player.x += speed` every frame).

**Why it's wrong:** Game runs at different speeds on different devices. On 120Hz monitors, player moves 2x faster. On slow devices, player moves slower.

**Do this instead:** Use fixed timestep updates. Accumulate frame time and run physics at constant rate regardless of render framerate.

### Anti-Pattern 2: Mixing Render and Update Logic

**What people do:** Put collision detection inside the draw function, or change game state while rendering.

**Why it's wrong:** Makes code hard to reason about, can cause visual glitches (changing state during render causes partial updates), prevents optimization (can't skip render frames).

**Do this instead:** Strict separation: update() changes state, render() only reads state and draws. Never modify game state in render.

### Anti-Pattern 3: Global Mutable State

**What people do:** Store player position, game state, current level as global variables modified from anywhere.

**Why it's wrong:** Hard to track what changes state, difficult to implement pause/resume, impossible to unit test.

**Do this instead:** Encapsulate state in objects/classes with clear interfaces. Game state modified only through defined methods (player.move(), levelManager.loadLevel()).

### Anti-Pattern 4: Polling Input Every Frame Without State Tracking

**What people do:** Check `keyPressed('jump')` in update loop, which fires every frame the key is held.

**Why it's wrong:** Jump triggers repeatedly while holding key (infinite jumping), can't distinguish press from hold.

**Do this instead:** Track key state transitions (keydown sets flag, keyup clears flag). For single-fire actions like jump, use "just pressed" detection (pressed this frame but not last frame).

### Anti-Pattern 5: Loading Assets in Game Loop

**What people do:** Load sprites or decode audio during gameplay.

**Why it's wrong:** Causes frame drops and stuttering during gameplay. Assets are async and may not be ready when needed.

**Do this instead:** Load all assets before game starts. Show loading screen while AssetManager.loadAll() completes. Only start game loop after assets ready.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| LocalStorage | Direct API calls | For save/load if implemented; no network latency |
| Web Audio API | AudioContext creation | Must handle browser autoplay restrictions (user gesture required) |
| requestAnimationFrame | Browser scheduling | Tab visibility affects call rate; handle inactive tabs |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Game Loop <-> Systems | Method calls | Loop calls update/render methods in fixed order |
| Entity Manager <-> Entities | Iteration pattern | Manager iterates entities, calls update() on each |
| Collision System <-> Entities | Event emission | Collision detected triggers events (death, bounce) |
| Input Handler <-> Player | Polling | Player polls input state each update, not callbacks |
| Level Manager <-> Entity Factory | Factory pattern | LevelManager provides data, factory creates instances |
| Audio Manager <-> Game Events | Event subscription | AudioManager listens for 'jump', 'death', 'levelComplete' events |

## Key Recommendations for This Project

### 1. Start with Single-File Prototype

Given the project's scope (20 levels, known mechanics, personal project), start with a working single-file prototype before splitting into modules. Get gameplay feel right first.

### 2. Use Bitmask Sprites

The project already has bitmask data. Implement programmatic sprite generation from bitmasks rather than loading PNGs - this matches the original's approach and creates a standalone game.

### 3. Procedural Audio Preferred

For authentic C64 feel, generate sounds procedurally using Web Audio API oscillators. The Game Report includes frequency data for the jump sound. This avoids asset loading and matches original SID chip characteristics.

### 4. Test Physics Constants Early

The "feel" of this game depends heavily on GRAVITY, JUMP_FORCE, and WALK_SPEED constants. Prototype physics with a simple test level first, tweak until it matches original feel, then implement full level system.

### 5. Consider Original 320x200 Internal Resolution

Render to a 320x200 offscreen canvas at native resolution, then scale up to 1024x768 display with CSS transform. This ensures pixel-perfect rendering and avoids sub-pixel anti-aliasing issues.

```javascript
// Internal canvas (native C64 resolution)
const gameCanvas = document.createElement('canvas');
gameCanvas.width = 320;
gameCanvas.height = 200;
const gameCtx = gameCanvas.getContext('2d', { alpha: false });

// Display canvas (scaled up)
const displayCanvas = document.getElementById('display');
displayCanvas.width = 1024;
displayCanvas.height = 768;
const displayCtx = displayCanvas.getContext('2d');
displayCtx.imageSmoothingEnabled = false; // Crisp pixel scaling

// In render:
displayCtx.drawImage(gameCanvas, 0, 0, 1024, 768);
```

## Sources

- [MDN: Anatomy of a Web Game](https://developer.mozilla.org/en-US/docs/Games/Anatomy) - Game loop architecture, fixed timestep implementation
- [MDN: 2D Collision Detection](https://developer.mozilla.org/en-US/docs/Games/Techniques/2D_collision_detection) - AABB and collision patterns
- [MDN: Canvas Optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) - Layered canvases, pixel-perfect rendering
- [MDN: Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) - Audio architecture for games
- [Game Programming Patterns: Game Loop](https://gameprogrammingpatterns.com/game-loop.html) - Fixed update, variable render pattern
- [Game Programming Patterns: State](https://gameprogrammingpatterns.com/state.html) - FSM for character states
- [Game Programming Patterns: Component](https://gameprogrammingpatterns.com/component.html) - Entity composition patterns

---
*Architecture research for: Snoopy C64 Recreation*
*Researched: 2026-01-24*
