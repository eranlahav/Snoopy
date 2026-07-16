export const SCREEN = {
  GAME_WIDTH: 320,
  GAME_HEIGHT: 200,
  GROUND_Y: 160,
  TOP_BAR_HEIGHT: 16,    // Two 8px text rows (C64 char rows)
  BORDER: 16,            // C64-style screen border (native px per side)
  SCALE: 3,
  DISPLAY_WIDTH: 1056,   // (320 + 2*16) * 3
  DISPLAY_HEIGHT: 696,   // (200 + 2*16) * 3
  DEATH_ZONE_Y: 180,
  TILE_WIDTH: 32,        // 320px / 10 tiles = 32px per tile
  TILE_COUNT: 10         // Number of tiles per level
} as const;

export const C64_COLORS = {
  // Authentic C64 palette (from c64-wiki.com)
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  RED: '#880000',
  CYAN: '#AAFFEE',
  PURPLE: '#CC44CC',
  GREEN: '#00CC55',
  BLUE: '#0000AA',
  YELLOW: '#EEEE77',
  ORANGE: '#DD8855',
  BROWN: '#664400',
  LIGHT_RED: '#FF7777',
  DARK_GREY: '#333333',
  GREY: '#777777',
  LIGHT_GREEN: '#AAFF66',
  LIGHT_BLUE: '#0088FF',
  LIGHT_GREY: '#BBBBBB',

  // Game-specific semantic aliases
  BACKGROUND: '#BBBBBB',      // Light gray (was cyan #70A4B2)
  DARK_BACKGROUND: '#000000', // Black sky for level 20 "AT NIGHT" (per video)
  FLOOR: '#00CC55',           // C64 green (grass)
  FENCE: '#664400',           // Brown wooden fence
  HAZARD: '#000000',          // Black for skulls/spikes
  LASER: '#CC4444',           // Red laser beams (per video frames)
  WATER: '#7878DC',           // Blue-lavender pool (level 3, per video)
  WATER_PINK: '#E09080',      // Salmon pool (level 6, per video)
  BORDER_BLUE: '#4646C8',     // C64 border + HUD bar during gameplay
  HUD_TEXT: '#1A1A88',        // Dark blue HUD text on the blue bar

  // Legacy (keep for any remaining references)
  HAZARD_RED: '#880000',
  HAZARD_PURPLE: '#CC44CC',
} as const;

export const TIMING = {
  PHYSICS_HZ: 60,
  PHYSICS_DT: 1000 / 60,
  MAX_FRAME_TIME: 200
} as const;

export const PHYSICS = {
  GRAVITY: 0.8,
  JUMP_FORCE: -12.0,  // Increased for 2-tile pit clearance (~75px jump distance)
  WALK_SPEED: 2.5     // Slightly faster walk for better feel
} as const;

export const GAME_STATE = {
  INITIAL_LIVES: 3
} as const;

/**
 * UI text constants
 *
 * 6px monospace fits two HUD text rows in the 16px top bar,
 * approximating the C64 character set at this scale.
 */
export const HUD = {
  FONT: '6px monospace'
} as const;

export const TRANSITION = {
  BLANK_DURATION: 400,    // Brief empty playfield before typing starts
  CHAR_INTERVAL: 60,      // ms per character in typing effect
  POST_TYPING_WAIT: 500   // Wait after typing complete
} as const;

export const AUDIO = {
  MASTER_VOLUME: 0.5,
  JUMP_START_FREQ: 400,
  JUMP_END_FREQ: 800,
  JUMP_DURATION: 0.25,
  WALK_DURATION: 0.05,
  DEATH_FREQ: 80,
  DEATH_DURATION: 0.3
} as const;

export const TITLE_SCREEN = {
  // Colors (from C64 palette - matching original screenshot)
  LOGO_GREEN: '#68A941',        // C64 green for S, n, P
  LOGO_YELLOW: '#DDDD00',       // C64 yellow for O, O, y

  // Text positions (native 320x200 resolution)
  HEADER_Y: 20,                 // "RADARSOFT PROUDLY PRESENTS:"
  LOGO_Y: 30,                   // "SnOOPy" logo (pixel art)
  PROMPT_Y: 105,                // "HIT ANY KEY TO START"
  CREDIT_Y: 120,                // Copyright line

  // Sprite position (Snoopy below text - adjusted for 34x64 scaled sprite)
  SPRITE_X: 143,                // Centered horizontally (~320/2 - 34/2)
  SPRITE_Y: 130,                // Below text, above bottom of screen

  // Text content
  HEADER_TEXT: 'RADARSOFT PROUDLY PRESENTS:',
  PROMPT_TEXT: 'HIT ANY KEY TO START',
  CREDIT_TEXT: "COPYRIGHT '84 PROGRAM BY C.KRAMER",

  // Font sizes
  HEADER_FONT: '8px monospace',
} as const;
