import { GameMode } from '../types';
import { GAME_STATE } from '../constants';

export class GameStateManager {
  private _lives: number;
  private _mode: GameMode;
  private _levelNumber: number;
  private _speedMultiplier: number = 1.0;
  private _loopCount: number = 0;
  private _previousMode: GameMode = GameMode.PLAYING;

  constructor() {
    this._lives = GAME_STATE.INITIAL_LIVES;
    this._mode = GameMode.TITLE_SCREEN;
    this._levelNumber = 1;
    this._speedMultiplier = 1.0;
    this._loopCount = 0;
    this._previousMode = GameMode.PLAYING;
  }

  // Start game from title screen (any key press)
  startGame(): void {
    if (this._mode === GameMode.TITLE_SCREEN) {
      this._mode = GameMode.PLAYING;
    }
  }

  // Getters for read-only access
  get lives(): number { return this._lives; }
  get mode(): GameMode { return this._mode; }
  get levelNumber(): number { return this._levelNumber; }
  get speedMultiplier(): number { return this._speedMultiplier; }
  get loopCount(): number { return this._loopCount; }

  // Set level number (called by LevelManager integration)
  setLevelNumber(num: number): void {
    this._levelNumber = num;
  }

  // Handle player death - decrement lives, check for game over
  handleDeath(): void {
    this._lives--;
    if (this._lives <= 0) {
      this._mode = GameMode.GAME_OVER;
    }
    // If lives > 0, stay in PLAYING for instant reset
  }

  // Start level transition
  startTransition(): void {
    this._mode = GameMode.LEVEL_TRANSITION;
  }

  // End transition, return to playing
  endTransition(): void {
    this._mode = GameMode.PLAYING;
  }

  // Increment loop count when all levels completed
  // Each loop increases speed by 10%
  incrementLoop(): void {
    this._loopCount++;
    this._speedMultiplier = 1.0 + (this._loopCount * 0.1);
  }

  // Toggle pause state (only works from PLAYING mode)
  togglePause(): void {
    if (this._mode === GameMode.PAUSED) {
      // Restore previous mode
      this._mode = this._previousMode;
    } else if (this._mode === GameMode.PLAYING) {
      // Save current mode and pause
      this._previousMode = this._mode;
      this._mode = GameMode.PAUSED;
    }
    // Do nothing if in GAME_OVER or LEVEL_TRANSITION
  }

  // After game over the original returns to the title screen
  returnToTitle(): void {
    this._lives = GAME_STATE.INITIAL_LIVES;
    this._mode = GameMode.TITLE_SCREEN;
    this._levelNumber = 1;
    this._speedMultiplier = 1.0;
    this._loopCount = 0;
    this._previousMode = GameMode.PLAYING;
  }

  // Full reset for new game
  reset(): void {
    this._lives = GAME_STATE.INITIAL_LIVES;
    this._mode = GameMode.PLAYING;
    this._levelNumber = 1;
    this._speedMultiplier = 1.0;
    this._loopCount = 0;
    this._previousMode = GameMode.PLAYING;
  }
}
