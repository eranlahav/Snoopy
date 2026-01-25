export interface GameState {
  running: boolean;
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
