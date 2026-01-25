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
  JUMP_FORCE: -10.0,
  WALK_SPEED: 2.0
} as const;
