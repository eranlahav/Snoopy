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
  BACKGROUND: '#70A4B2',
  DARK_BACKGROUND: '#1A1A2E',  // Dark blue-black for level 20
  FLOOR: '#A8E72E',
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  HAZARD_RED: '#880000',
  HAZARD_PURPLE: '#8B3F96'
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
