export interface GameState {
  running: boolean;
}

export enum GameMode {
  PLAYING = 'PLAYING',
  LEVEL_TRANSITION = 'LEVEL_TRANSITION',
  GAME_OVER = 'GAME_OVER'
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
export type HazardType = 'SPIKE' | 'SKULL' | 'PILLAR';
export type EntityType = HazardType | 'MOVING_SPIKE';  // MOVING_SPIKE for Phase 6

// Entity definition in level data
export interface EntityDef {
  type: EntityType;
  x: number;
  y?: number;           // Defaults to ground level if not specified
  width?: number;       // For pillars (default 16)
  height?: number;      // For pillars (variable height)
  from?: 'TOP' | 'BOTTOM';  // For pillars - where they extend from
}

// Level definition
export interface Level {
  id: number;           // Level number (1-20)
  name: string;         // Display name (e.g., "LOOK OUT SNOOPY")
  hint: string;         // Hint text for player
  layout: number[];     // 10-element array: 0=pit, 1=solid, 2=spike
  entities: EntityDef[];// Static and moving hazards
}
