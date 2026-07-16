export interface GameState {
  running: boolean;
}

export enum GameMode {
  TITLE_SCREEN = 'TITLE_SCREEN',    // Initial state, shown before gameplay
  PLAYING = 'PLAYING',
  LEVEL_TRANSITION = 'LEVEL_TRANSITION',
  GAME_OVER = 'GAME_OVER',
  PAUSED = 'PAUSED'
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export enum PlayerState {
  IDLE = 'IDLE',
  WALK = 'WALK',
  JUMP = 'JUMP',
  FALL = 'FALL',
  DEAD = 'DEAD'
}

// Entity types for level objects
export type HazardType = 'SPIKE' | 'SKULL' | 'PILLAR' | 'HANGING_BAR';

// Dynamic entity types (Phase 6 + Phase 7)
export type DynamicEntityType =
  | 'MOVING_SPIKE'
  | 'ELEVATOR'
  | 'LASER_BEAM'
  | 'MOVING_PLATFORM'
  | 'FALLING_OBJECT'
  | 'MOVING_GATE'
  | 'INVISIBLE_HAZARD'
  | 'FALLING_SKULL'
  | 'MOVING_BAR'
  | 'MOVING_LOG';

export type EntityType = HazardType | DynamicEntityType;

// Entity definition in level data
export interface EntityDef {
  type: EntityType;
  x: number;
  y?: number;           // Defaults to ground level if not specified
  width?: number;       // For pillars (default 16)
  height?: number;      // For pillars (variable height)
  from?: 'TOP' | 'BOTTOM';  // For pillars - where they extend from
  // Dynamic entity properties (Phase 6)
  startX?: number;          // Movement range start
  endX?: number;            // Movement range end
  startY?: number;          // Vertical range start
  endY?: number;            // Vertical range end
  speed?: number;           // Movement speed (pixels per frame)
  interval?: number;        // Cycle time (ms) for timed entities
  activeDuration?: number;  // Active time (ms) for lasers
  direction?: 'horizontal' | 'vertical';
  spawnInterval?: number;   // For falling objects
  fallSpeed?: number;       // For falling objects
  maxSkulls?: number;       // For FALLING_SKULL spawner pool size
  color?: string;           // Fill color for blocks (StaticBlock/MovingBlock)
  stem?: boolean;           // StaticBlock pedestal: draw a thin stem below
}

// Level definition
export interface Level {
  id: number;           // Level number (1-20)
  name: string;         // Display name (e.g., "LOOK OUT SNOOPY")
  hint: string;         // Hint text for player
  layout: number[];     // 10-element array: 0=pit, 1=solid, 2=spike
  entities: EntityDef[];// Static and moving hazards
  // Special level flags (Phase 7)
  hidePlayer?: boolean;    // Level 19: player sprite hidden but controls work
  hideHazards?: boolean;   // Level 13: static hazards hidden but collision active
  darkMode?: boolean;      // Level 20: dark background palette
  hasWater?: boolean;      // True for water levels (pits show blue water)
}
