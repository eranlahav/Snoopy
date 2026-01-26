export const SCREEN = {
  GAME_WIDTH: 320,
  GAME_HEIGHT: 200,
  GROUND_Y: 160,
  TOP_BAR_HEIGHT: 15,
  SCALE: 3,
  DISPLAY_WIDTH: 960,
  DISPLAY_HEIGHT: 600,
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
  DARK_BACKGROUND: '#333333', // Dark grey for level 20
  FLOOR: '#00CC55',           // C64 green (grass)
  FENCE: '#664400',           // Brown wooden fence
  HAZARD: '#000000',          // Black for skulls/spikes
  LASER: '#0000AA',           // Blue laser beams
  WATER: '#0000AA',           // Blue water in pits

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
  INITIAL_LIVES: 3,
  LEVEL_COMPLETE_SCORE: 100
} as const;

/**
 * HUD positioning constants
 *
 * Layout matches original C64 game:
 * - LIVES on far left
 * - Level name centered
 * - Score on far right
 * - All within 15px black top bar
 *
 * Font: 8px monospace approximates C64 character set
 * Verified against snoopy_1.png through snoopy_7.png
 */
export const HUD = {
  LIVES_X: 5,
  SCORE_X: 315,
  LEVEL_NAME_X: 160,
  TEXT_Y: 10,
  FONT: '8px monospace'
} as const;

export const TRANSITION = {
  BLACK_DURATION: 500,    // 0.5s black screen before typing
  CHAR_INTERVAL: 80,      // ms per character in typing effect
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
  // Colors (from C64 palette analysis)
  HEADER_COLOR: '#C0C0C0',      // Light gray for header text
  LOGO_OLIVE: '#6B8E23',        // Olive green for S, n, P, y
  LOGO_YELLOW: '#DAA520',       // Gold/yellow for O, O
  PROMPT_COLOR: '#C0C0C0',      // Light gray for prompt
  CREDIT_COLOR: '#C0C0C0',      // Light gray for credit

  // Text positions (native 320x200 resolution)
  HEADER_Y: 30,                 // "RADARSOFT PROUDLY PRESENTS:"
  LOGO_Y: 60,                   // "SnOOPy" logo
  PROMPT_Y: 110,                // "HIT ANY KEY TO START"
  CREDIT_Y: 140,                // Copyright line

  // Sprite position (Snoopy below text)
  SPRITE_X: 148,                // Centered horizontally (~320/2 - 24/2)
  SPRITE_Y: 155,                // Below credit text

  // Text content
  HEADER_TEXT: 'RADARSOFT PROUDLY PRESENTS:',
  PROMPT_TEXT: 'HIT ANY KEY TO START',
  CREDIT_TEXT: "COPYRIGHT '84 PROGRAM BY C.KRAMER",

  // Font sizes
  HEADER_FONT: '8px monospace',
  LOGO_FONT: '16px monospace',  // Larger for logo emphasis
} as const;
