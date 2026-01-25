import { GameMode } from '../types';
import { GAME_STATE } from '../constants';

export class GameStateManager {
  private _lives: number;
  private _score: number;
  private _mode: GameMode;
  private _levelNumber: number;

  constructor() {
    this._lives = GAME_STATE.INITIAL_LIVES;
    this._score = 0;
    this._mode = GameMode.PLAYING;
    this._levelNumber = 1;
  }

  // Getters for read-only access
  get lives(): number { return this._lives; }
  get score(): number { return this._score; }
  get mode(): GameMode { return this._mode; }
  get levelNumber(): number { return this._levelNumber; }

  // Set level number (called by LevelManager integration)
  setLevelNumber(num: number): void {
    this._levelNumber = num;
  }

  // Add points to score
  addScore(points: number): void {
    this._score += points;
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

  // Full reset for new game
  reset(): void {
    this._lives = GAME_STATE.INITIAL_LIVES;
    this._score = 0;
    this._mode = GameMode.PLAYING;
    this._levelNumber = 1;
  }
}
