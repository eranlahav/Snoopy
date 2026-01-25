# Technical Overview & Global Assets

Visual Style (Graphics)
Resolution/Aspect: 320x200 pixel grid (standard C64 resolution), 4:3 aspect ratio.

Palette: Commodore 64 16-color palette.

Background: Always Cyan (Blue-Green) or Light Blue (varies by stage, but predominantly Cyan #7).

Floor: usually Green or Yellow.

Hazards: Red, Purple, Black.

Sprite (Snoopy):

Side-scrolling view. Snoopy faces right.

Animation States:

Idle: Standing on two feet.

Walk: 2-3 frame animation of legs shuffling (very fast/scuttling appearance).

Jump: Legs extended, ears flopping slightly.

Death: Sprite typically freezes, flashes, or turns upside down depending on the version, followed by a screen reset.

1. Audio Design
Background Music (BGM): A chiptune rendition of "The Entertainer" by Scott Joplin. It plays on a continuous loop.

Note to Coder: The tempo is medium-fast. It does not reset between levels; it plays continuously.

Sound Effects (SFX):

Walking: A rapid, scratchy "Shh-shh-shh-shh" white noise sound synced with movement.

Jumping: A distinct, rising "Bloop!" or "Huiiip!" synthesized tone.

Death/Collision: A harsh, low-pitch buzz or "Crunch" noise.

1. Core Gameplay Logic
Goal: Move Snoopy from the far Left of the screen to the far Right edge.

Controls: Left, Right, Jump (Up or Button).

Physics:

Jump Arc: Fixed height. No air control (once you jump, you are committed to the arc).

Collision: Pixel-perfect collision. Touching any hazard (non-floor object) results in instant death.

Looping: There are 20 Levels. After Level 20, the game loops back to Level 1 but at a faster game speed.

II. Detailed Stage-by-Stage Breakdown
Below is the specific logic for the levels seen in the video. The text at the top of the screen is the Level Title (and often a hint).

Level 1: "LOOK OUT SNOOPY"
Visuals:

Flat green floor.

A single, wide white gap (pit) in the middle of the screen.

Logic:

Player walks right.

Must trigger Jump at the edge of the pit.

If Snoopy falls in the pit (y-axis drops below floor level) -> Reset.

Level 2: "JUMPING SNOOPY"
Visuals:

Floor is interrupted by 3 or 4 triangular "volcano" shapes (Red/White).

Logic:

Standard platforming.

Hazards are static.

Player must perform rhythmic jumps over the triangles. Touching the triangle tip -> Reset.

Level 3: "TAKE CARE SNOOPY"
Visuals:

Several vertical Black Bars or Pillars hanging from the top or rising from the bottom.

Logic:

Stationary obstacles.

Player must jump between or over the bars.

Collision with black pixels -> Reset.

Level 4: "GOOD LUCK SNOOPY"
Visuals:

A flat floor.

Moving Hazard: A white/red triangle moving horizontally back and forth in the center.

Logic:

First introduction of dynamic timing.

Player must wait for the triangle to move away or jump over it while it moves.

Level 5: "BEWARE SNOOPY"
Visuals:

Small skull icons or blocky "rocks" scattered on the floor.

Logic:

Precision jumping. Gaps between hazards are smaller.

Level 6: "IT'S POSSIBLE SNOOPY"
Visuals:

Rows of "Logs" or horizontal rectangles moving across the screen (like Frogger).

Logic:

Directional Threat: Objects move Right-to-Left.

Player must jump over them against the flow of traffic.

Level 7: "UP YOU GO SNOOPY" (The Elevator)
Visuals:

A large wall blocks the path.

A horizontal platform (Elevator) sits on the ground.

Logic:

Trigger Mechanism: The elevator does not move automatically.

Snoopy must stand on the platform and wait (or press Up/Jump depending on exact version) to trigger the lift.

Once at the top, jump right to clear the wall.

Level 8: "YOU CAN DO IT"
Visuals:

Moving platforms over a large pit.

Logic:

Snoopy must land on a moving platform.

Physics Check: Snoopy must inherit the velocity of the platform (move with it) while standing on it.

Level 9: "LASERS"
Visuals:

Two or three vertical lines (Laser beams) flashing on and off.

Logic:

Timer Logic: The lasers cycle active/inactive every ~2 seconds.

Player must wait for the beam to disappear before walking through.

Level 10: "MORE LASERS"
Visuals:

Similar to Level 9, but the frequency is higher (flashing faster) or there are more beams.

Level 11: "IT'S EASY"
Visuals:

Large Orange Boxes blocking the path that move vertically or horizontally slowly.

Logic:

"Gate" mechanic. Wait for the box to slide out of the way to open the path.

Level 12: "GOOD DOG SNOOPY"
Visuals:

Objects falling from the sky (Rain/Debris).

Logic:

RNG/Pattern: Objects fall at fixed X-coordinates.

Player must sprint (walk continuous right) when the gap in falling objects appears.

Level 13: "IT'S INVISIBLE"
Visuals:

Seemingly empty floor.

Logic:

Invisible Hazards: There are invisible blocks that kill the player if touched.

Dev Note: The collision boxes exist, but the sprite rendering for them is disabled. The player must memorize where to jump (trial and error level).

Level 14: "CATCH IT"
Visuals:

A fast-moving object flies across the screen.

Logic:

Unlike other levels, sometimes this level requires touching a specific item to open the exit, or simply avoiding a very fast projectile. (Usually, in this game, it's just avoidance).

Level 17: "FIGURE IT"
Logic:

A puzzle level. The platform may only move if Snoopy jumps in place, or moves only when Snoopy is moving. It requires specific input manipulation to progress.

Level 19: "WHERE IS SNOOPY?"
Visuals:

Normal level layout.

Logic:

Sprite Rendering Disabled: Snoopy's sprite is turned OFF (Invisible).

The player must navigate the level blind, estimating Snoopy's position based on movement speed and jump physics.

Level 20: "AT NIGHT"
Visuals:

The background color changes (often Black or Dark Blue).

Hazards are white/bright to contrast.

Logic:

Final gauntlet. Mix of moving hazards and precision jumps.

Completion: Upon finishing Level 20, the screen flashes text (e.g., "WELL DONE") and immediately loads Level 1 with Speed = Speed + 10%.

V. Graphic Asset Specifications (The Sprite Sheet)
To recreate the authentic Commodore 64 look, the coder should generate assets using these constraints.

1. The Palette (C64 Standard)
Background: Cyan (Hex: #70A4B2)

Snoopy: White (Hex: #FFFFFF) with Black (Hex: #000000) details (ear, nose, spot).

Floor/Ground: Light Green (Hex: #A8E72E)

Hazards/Enemies: Red (Hex: #880000) or Purple (Hex: #8B3F96)

1. Character Sprite: "Snoopy"
Dimensions: 24px width x 21px height.

Animation Frames:

Frame 0 (Idle): Snoopy standing, facing Right. Head up, ear down.

Frame 1 (Walk A): Legs split wide (scissor pose), ear flops up slightly.

Frame 2 (Walk B): Legs together (mid-stride), ear down.

Frame 3 (Jump): Legs fully extended back, nose pointed slightly up, ear horizontal (flying pose).

Frame 4 (Dead): Same as Idle but flipped vertically (upside down) OR a "crumpled" sprite where he is lying on his back.

1. Tile Assets (Environment)
Floor Block: 32x32px block. Solid Green.

The Pit (Level 1): Just an absence of Floor Blocks (Background color shows through).

The "Spike" (Level 2): 16x16px Triangle. White outline, filled with Red.

The "Elevator" (Level 7): 40x10px Rectangle. White.

VI. Engine Logic: Pseudo-Code Script
This script outlines the Level 1 Core Loop. It handles the specific "stiff" physics of 80s platformers (no air control, fixed jump arcs).

Target Language: Python style pseudo-code (adaptable to C#, Unity, or Godot).

Python

# --- GLOBAL CONSTANTS ---

SCREEN_WIDTH = 320
SCREEN_HEIGHT = 200
GROUND_LEVEL_Y = 160  # The pixel Y coordinate of the floor

# --- PHYSICS CONSTANTS ---

GRAVITY = 0.8
JUMP_FORCE = -10.0
WALK_SPEED = 2.0

# --- SNOOPY OBJECT ---

class Snoopy:
    x = 10           # Start on left
    y = GROUND_LEVEL_Y
    velocity_y = 0
    state = "IDLE"   # States: IDLE, WALK, JUMP, FALL, DEAD
    facing = "RIGHT"
    is_grounded = True

# --- INPUT HANDLING ---

def handle_input():
    if key_pressed("RIGHT"):
        Snoopy.x += WALK_SPEED
        Snoopy.state = "WALK"
        play_sound("scratchy_step.wav") # Loop fast

    elif key_pressed("LEFT"):
        Snoopy.x -= WALK_SPEED
        Snoopy.state = "WALK"
        # Note: In the original, turning left often doesn't flip the sprite immediately 
        # or he moonwalks. For modern feel, flip sprite.
        
    else:
        if Snoopy.is_grounded:
            Snoopy.state = "IDLE"

    if key_pressed("SPACE") and Snoopy.is_grounded:
        Snoopy.velocity_y = JUMP_FORCE
        Snoopy.is_grounded = False
        Snoopy.state = "JUMP"
        play_sound("bloop_jump.wav")

# --- PHYSICS UPDATE LOOP (Run 60 times per second) ---

def update_physics():
    # Apply Gravity
    Snoopy.velocity_y += GRAVITY
    Snoopy.y += Snoopy.velocity_y

    # LEVEL 1 COLLISION (The Pit)
    # The pit is located between X=140 and X=180
    pit_start = 140
    pit_end = 180
    
    # Check Ground Collision
    if Snoopy.y >= GROUND_LEVEL_Y:
        
        # If we are OVER the pit, gravity continues (Death logic)
        if Snoopy.x > pit_start and Snoopy.x < pit_end:
            Snoopy.is_grounded = False
            # Let him fall through the bottom of screen
            
        # If we are on safe ground
        else:
            Snoopy.y = GROUND_LEVEL_Y
            Snoopy.velocity_y = 0
            Snoopy.is_grounded = True

    # Check Death (Fell off screen)
    if Snoopy.y > SCREEN_HEIGHT + 20:
        trigger_death()

    # Check Victory (Reached Right Edge)
    if Snoopy.x >= SCREEN_WIDTH:
        load_level(current_level + 1)
        Snoopy.x = 10 # Reset to left

# --- DEATH SEQUENCE ---

def trigger_death():
    pause_game()
    stop_music()
    play_sound("crunch_buzz.wav")

    # Visual Effect: Flash sprite or flip upside down
    Snoopy.sprite = "DEAD_FRAME"
    wait_seconds(2.0)
    
    # Reset Level
    reset_level()
    start_music()

VII. Audio "Tracer" for the Coder
Since you want the coder to retrace the soundscape, here is the specific frequency map for the two main sounds:

The Jump Sound:

Waveform: Triangle Wave.

Envelope: Fast Attack (0ms), Moderate Decay.

Pitch Shift: Starts at ~400Hz and slides rapidly up to ~800Hz over 0.2 seconds.

The Walk Sound:

Waveform: Noise Channel (White Noise).

Pattern: Short burst (0.05s) triggered every 8 frames of animation.

Effect: Sounds like sandpaper rubbing together.

IX. Level Data Structure (JSON Format)
I have formatted the levels into a JSON-style structure. This separates the Static Terrain (things that don't move) from the Dynamic Entities (enemies/elevators).

Grid System: The screen is divided into 10 columns (width) and 1 row (floor).

Legend:

1: Solid Floor (Green)

0: Pit / Empty Air (Death if Snoopy falls)

2: Static Spike/Triangle (Death if touched)

3: Tall Wall (Blocks movement)

The Level Database
JSON
{
  "level_config": {
    "tile_size": 32,
    "floor_y_position": 160
  },
  "levels": [
    {
      "id": 1,
      "name": "LOOK OUT SNOOPY",
      "hint": "Jump over the gap.",
      "layout": [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],
      "entities": []
    },
    {
      "id": 2,
      "name": "JUMPING SNOOPY",
      "hint": "Time your jumps.",
      "layout": [1, 1, 2, 1, 2, 1, 2, 1, 1, 1],
      "entities": []
    },
    {
      "id": 3,
      "name": "TAKE CARE SNOOPY",
      "hint": "Vertical bars block the way.",
      "layout": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      "entities": [
        {"type": "PILLAR", "x": 100, "height": 80, "from": "TOP"},
        {"type": "PILLAR", "x": 200, "height": 80, "from": "BOTTOM"}
      ]
    },
    {
      "id": 4,
      "name": "GOOD LUCK SNOOPY",
      "hint": "Moving triangle.",
      "layout": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      "entities": [
        {"type": "MOVING_SPIKE", "start_x": 100, "end_x": 220, "speed": 3}
      ]
    },
    {
      "id": 7,
      "name": "UP YOU GO SNOOPY",
      "hint": "Wait for the lift.",
      "layout": [1, 1, 0, 0, 0, 3, 3, 1, 1, 1],
      "entities": [
        {"type": "ELEVATOR", "x": 90, "y_start": 160, "y_end": 100, "trigger": "TOUCH"}
      ]
    },
    {
      "id": 9,
      "name": "LASERS",
      "hint": "Wait for the flash.",
      "layout": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      "entities": [
        {"type": "LASER_BEAM", "x": 150, "interval": 2000, "active_duration": 1000},
        {"type": "LASER_BEAM", "x": 250, "interval": 2000, "active_duration": 1000}
      ]
    }
  ]
}
X. Entity Logic (For the Coder)
The coder needs to program specific behaviors for the "Entities" defined above. Here is the logic for the complex ones:

1. The Moving Spike (Level 4)
Visual: A Red/White triangle.

Behavior: Ping-Pong movement.

Logic:

Python
if entity.x >= entity.end_x:
    entity.direction = -1 (Left)
elif entity.x <= entity.start_x:
    entity.direction = 1 (Right)
entity.x += entity.speed * entity.direction
2. The Elevator (Level 7)
Visual: A flat white platform.

State Machine:

WAITING: Sits at y_start. Checks if Snoopy's hitbox is on top of it.

RISING: If triggered, move Y upwards until y_end.

HOLD: Stay at y_end for 3 seconds.

FALLING: Return to y_start.

Crucial Physics Note: When Snoopy is on the elevator, you must add the elevator's Y-velocity to Snoopy's Y-position, or he will fall through it.

1. The Laser Beam (Level 9)
Visual: A vertical dashed line (Red).

Logic:

Uses a timer (ms).

0ms - 2000ms: OFF (Safe to walk).

2000ms - 3000ms: ON (Death if Snoopy.x matches Laser.x).

Sound Cue: The laser should make a high-pitched "Zzzzt" sound when active.

XI. Detailed Audio-Visual Syncing
To get the "old computer" feel, the coder must implement these specific audio-visual quirks found in the video:

The "Next Level" Transition:

Visual: When Snoopy touches the right edge of the screen, the screen should immediately turn Black for 0.5 seconds.

Visual: The text at the top (Level Name) types out one character at a time: L... O... O... K... ... O... U... T...

Audio: No music during the text typing.

The "Death" Reset:

Visual: The screen does not fade out. It "hard cuts" (resets instantly) to the start of the level.

Audio: The music (The Entertainer) should NOT restart from the beginning. It should continue playing from exactly where it left off. This is a very specific C64 audio driver characteristic.

XII. Final Prompt for the AI Coder
You can now copy and paste this prompt below to your AI coder (Claude, ChatGPT, etc.) to start the build. It contains the context of all three parts we discussed.

[COPY THIS PROMPT]

"I need you to build a replica of the 1984 Commodore 64 game 'Snoopy' using Python (Pygame) or HTML5 (Canvas/JS).

Core Specs:

Resolution: 320x200 scaled up 2x.

Background Color: Cyan (#70A4B2). Floor Color: Green (#A8E72E).

Music: Loop 'The Entertainer' (Scott Joplin) in 8-bit style.

Character Physics:

Movement is strict. No acceleration/deceleration. Instant speed.

Jump is a fixed arc. You cannot control direction mid-air.

Walking Sound: Play a white noise 'shh-shh' sound only when moving on ground.

Level Data: Use the following JSON structure to generate Level 1, 2, 3, 4, 7, and 9: [INSERT THE JSON DATA FROM SECTION IX HERE]

Entities: Implement the 'Elevator' logic for Level 7 where the player must stand on it to trigger it rising. Implement 'Lasers' for Level 9 that toggle on/off on a timer.

Start by building the Engine and Level 1. Let me know when the grey box prototype is ready."
