import { Level } from '../types';

/**
 * Level data for Snoopy C64 Recreation
 *
 * Layout array: 10 columns, each 32px wide (320/10=32)
 * - 0 = pit (player falls through)
 * - 1 = solid floor
 * - 2 = spike hazard on floor (treated as solid for standing)
 *
 * Entity x positions are in native 320px coordinates
 */
export const LEVELS: Level[] = [
  /**
   * LEVEL 1: "LOOK OUT SNOOPY"
   * Reference: snoopy_7.png
   *
   * Visual audit: Pit in center-right area, ~2 tiles wide
   * Layout columns 4-5 = x: 128-191 pixels
   * Status: MATCHES original screenshot
   */
  {
    id: 1,
    name: 'LOOK OUT SNOOPY',
    hint: 'Jump over the gap',
    layout: [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],  // Pit in columns 4-5
    entities: []
  },
  /**
   * LEVEL 2: "JUMPING SNOOPY"
   * Reference: Screenshots/stage 2.png
   *
   * Visual audit: TWO black triangles on the floor
   * (~x58 and ~x188 in native 320px coordinates)
   */
  {
    id: 2,
    name: 'JUMPING SNOOPY',
    hint: 'Time your jumps',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      { type: 'SPIKE', x: 58 },   // Left triangle
      { type: 'SPIKE', x: 188 }   // Center-right triangle
    ]
  },
  {
    id: 3,
    name: 'TAKE CARE SNOOPY',
    hint: 'Ride the raft',
    layout: [1, 1, 0, 0, 0, 0, 1, 1, 1, 1],  // Water pit in columns 2-5
    entities: [
      // Pool spans x 64-192; endX keeps the raft's RIGHT edge (x+48)
      // inside the pool at both extremes (per stage 3 reference shot)
      { type: 'MOVING_PLATFORM', x: 80, y: 140, width: 48, height: 10,
        startX: 64, endX: 144, speed: 1.5, direction: 'horizontal' }
    ],
    hasWater: true  // Blue water fills the pit area
  },
  /**
   * LEVEL 4: "GOOD LUCK SNOOPY"
   * Reference: Screenshots/stage 4.png
   *
   * Piston bars pump down from the ceiling into the walkway; the
   * player times a walk under each raised bar. Bars are anti-phased
   * (1st/3rd start raised, 2nd/4th start extended) so the rhythm
   * alternates. Static spike guards the exit.
   */
  {
    id: 4,
    name: 'GOOD LUCK SNOOPY',
    hint: 'Watch the bars',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      { type: 'MOVING_BAR', x: 80, y: 16, speed: 1 },
      { type: 'MOVING_BAR', x: 120, y: 96, speed: 1 },
      { type: 'MOVING_BAR', x: 200, y: 16, speed: 1 },
      { type: 'MOVING_BAR', x: 240, y: 96, speed: 1 },
      { type: 'SPIKE', x: 280 }
    ]
  },
  /**
   * LEVEL 5: "BEWARE SNOOPY"
   * Reference: Screenshots/stage 5.png
   *
   * Visual audit: Skulls falling from top of screen at different heights
   * Screenshot proves continuous falling behavior (not static floor skulls)
   * Status: CORRECTED to match C64 original falling skull behavior
   */
  {
    id: 5,
    name: 'BEWARE SNOOPY',
    hint: 'Falling skulls!',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      {
        type: 'FALLING_SKULL',
        x: 0,  // X not used - spawner creates at random positions
        spawnInterval: 1000,  // ~60 frames at 60fps
        fallSpeed: 2,
        maxSkulls: 8
      }
    ]
  },
  // ===== LEVELS 6-12: Dynamic Entities (Phase 6) =====
  /**
   * LEVEL 6: "IT'S POSSIBLE SNOOPY"
   *
   * Original (per video): Frogger-style logs sliding along the
   * FLOOR right-to-left; the player jumps over them against the
   * flow of traffic. Not floating platforms.
   */
  {
    id: 6,
    name: "IT'S POSSIBLE SNOOPY",
    hint: 'Jump over the logs',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      // Two logs, evenly spaced around the 360px wrap cycle, at a
      // moderate speed — three fast logs left jump windows too tight
      { type: 'MOVING_LOG', x: 120, speed: 1.5 },
      { type: 'MOVING_LOG', x: 300, speed: 1.5 }
    ]
  },
  /**
   * LEVEL 7: "UP YOU GO SNOOPY"
   * Reference: snoopy_4.png, snoopy_5.png
   *
   * Visual audit: Wide water pit with elevator
   * Layout columns 2-5 = pit spans 4 tiles (128px)
   * Status: MATCHES water level style
   */
  {
    id: 7,
    name: 'UP YOU GO SNOOPY',
    hint: 'Wait for the lift',
    layout: [1, 1, 0, 0, 0, 0, 1, 1, 1, 1],
    entities: [
      { type: 'ELEVATOR', x: 70, startY: 150, endY: 50, speed: 1.5 }
    ],
    hasWater: true  // Water crossing level
  },
  /**
   * LEVEL 8: "YOU CAN DO IT"
   * Reference: snoopy_5.png
   *
   * Visual audit: Wide water pit with moving platforms
   * Layout columns 2-7 = pit spans 6 tiles (192px)
   * Status: MATCHES wider water level style
   */
  {
    id: 8,
    name: 'YOU CAN DO IT',
    hint: 'Ride the platforms',
    layout: [1, 1, 0, 0, 0, 0, 0, 0, 1, 1],
    entities: [
      { type: 'MOVING_PLATFORM', x: 64, y: 130, width: 48, height: 10, startX: 64, endX: 200, speed: 1.5, direction: 'horizontal' },
      { type: 'MOVING_PLATFORM', x: 150, y: 100, width: 48, height: 10, startX: 100, endX: 230, speed: 2, direction: 'horizontal' }
    ],
    hasWater: true  // Water crossing level
  },
  {
    id: 9,
    name: 'LASERS',
    hint: 'Wait for the flash',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'LASER_BEAM', x: 100, interval: 3000, activeDuration: 1000 },
      { type: 'LASER_BEAM', x: 200, interval: 3000, activeDuration: 1000 }
    ]
  },
  {
    id: 10,
    name: 'MORE LASERS',
    hint: 'Faster timing',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'LASER_BEAM', x: 80, interval: 2000, activeDuration: 800 },
      { type: 'LASER_BEAM', x: 150, interval: 2500, activeDuration: 700 },
      { type: 'LASER_BEAM', x: 220, interval: 2000, activeDuration: 800 }
    ]
  },
  {
    id: 11,
    name: "IT'S EASY",
    hint: 'Wait for the gate',
    layout: [1, 1, 1, 3, 3, 3, 1, 1, 1, 1],
    entities: [
      { type: 'MOVING_GATE', x: 96, startY: 80, endY: 20, width: 16, height: 70, speed: 0.8 }
    ]
  },
  {
    id: 12,
    name: 'GOOD DOG SNOOPY',
    hint: 'Watch the sky',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'FALLING_OBJECT', x: 80, spawnInterval: 2500, fallSpeed: 3 },
      { type: 'FALLING_OBJECT', x: 160, spawnInterval: 1800, fallSpeed: 4 },
      { type: 'FALLING_OBJECT', x: 240, spawnInterval: 3000, fallSpeed: 3 }
    ]
  },
  // ===== LEVELS 13-20: Special Effects + Final Challenges (Phase 7) =====
  {
    id: 13,
    name: "IT'S INVISIBLE",
    hint: 'Trust your instincts',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'INVISIBLE_HAZARD', x: 80 },
      { type: 'INVISIBLE_HAZARD', x: 140 },
      { type: 'INVISIBLE_HAZARD', x: 200 },
      { type: 'INVISIBLE_HAZARD', x: 260 }
    ]
  },
  {
    id: 14,
    name: 'CATCH IT',
    hint: 'Fast reflexes required',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'MOVING_SPIKE', x: 50, startX: 30, endX: 280, speed: 4 },
      { type: 'SPIKE', x: 160 }
    ]
  },
  {
    id: 15,
    name: 'TOUGH LUCK',
    hint: 'Combine your skills',
    layout: [1, 1, 0, 1, 1, 1, 0, 1, 1, 1],
    entities: [
      { type: 'SPIKE', x: 110 },
      { type: 'SKULL', x: 200 },
      { type: 'MOVING_SPIKE', x: 240, startX: 220, endX: 300, speed: 2 }
    ]
  },
  {
    id: 16,
    name: 'TRICKY SNOOPY',
    hint: 'Watch the patterns',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    entities: [
      { type: 'LASER_BEAM', x: 70, interval: 2000, activeDuration: 800 },
      { type: 'MOVING_SPIKE', x: 150, startX: 100, endX: 200, speed: 2.5 },
      { type: 'LASER_BEAM', x: 250, interval: 2500, activeDuration: 1000 }
    ]
  },
  {
    id: 17,
    name: 'FIGURE IT',
    hint: 'Timing is everything',
    layout: [1, 1, 0, 0, 0, 0, 1, 1, 1, 1],
    entities: [
      { type: 'ELEVATOR', x: 70, startY: 150, endY: 50, speed: 1.2 },
      { type: 'MOVING_PLATFORM', x: 150, y: 100, width: 48, height: 10, startX: 130, endX: 220, speed: 1.5, direction: 'horizontal' }
    ],
    hasWater: true  // Water crossing level
  },
  {
    id: 18,
    name: 'NEARLY THERE',
    hint: 'One more push',
    layout: [1, 1, 1, 0, 0, 0, 0, 1, 1, 1],
    entities: [
      { type: 'FALLING_OBJECT', x: 60, spawnInterval: 2000, fallSpeed: 4 },
      { type: 'MOVING_PLATFORM', x: 100, y: 120, width: 48, height: 10, startX: 96, endX: 192, speed: 2, direction: 'horizontal' },
      { type: 'FALLING_OBJECT', x: 200, spawnInterval: 2500, fallSpeed: 3.5 },
      { type: 'SPIKE', x: 250 }
    ],
    hasWater: true  // Water crossing level
  },
  {
    id: 19,
    name: 'WHERE IS SNOOPY?',
    hint: 'Navigate blind',
    layout: [1, 1, 1, 0, 0, 1, 1, 1, 1, 1],
    entities: [
      { type: 'SPIKE', x: 80 },
      { type: 'SPIKE', x: 180 },
      { type: 'SKULL', x: 250 }
    ],
    hidePlayer: true  // Player sprite invisible but controls still work
  },
  {
    id: 20,
    name: 'AT NIGHT',
    hint: 'The final challenge',
    layout: [1, 1, 0, 1, 1, 0, 1, 1, 0, 1],
    entities: [
      { type: 'MOVING_SPIKE', x: 50, startX: 30, endX: 100, speed: 2.5 },
      { type: 'SKULL', x: 110 },
      { type: 'LASER_BEAM', x: 175, interval: 2000, activeDuration: 900 },
      { type: 'FALLING_OBJECT', x: 230, spawnInterval: 2200, fallSpeed: 3.5 },
      { type: 'SPIKE', x: 280 }
    ],
    darkMode: true  // Dark background for final level
  }
];
