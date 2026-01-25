/**
 * LevelManager - Level loading and state management
 *
 * Handles level transitions, exposes current level data,
 * and provides floor collision queries.
 */

import { Level, EntityDef } from '../types';
import { LEVELS } from '../data/levels';
import { SCREEN } from '../constants';
import { isOverPit, isOnSolidGround } from './CollisionSystem';

export class LevelManager {
  private levels: Level[];
  private currentIndex: number = 0;

  constructor() {
    this.levels = LEVELS;
  }

  /**
   * Load a level by index (0-based)
   * @param index Level index (0 = Level 1)
   */
  loadLevel(index: number): void {
    if (index < 0 || index >= this.levels.length) {
      console.warn(`Level index ${index} out of bounds, wrapping`);
      index = index % this.levels.length;
      if (index < 0) index += this.levels.length;
    }
    this.currentIndex = index;
    console.log(`Loaded level ${this.currentLevel.id}: ${this.currentLevel.name}`);
  }

  /**
   * Advance to next level
   * Wraps to level 1 after last level
   */
  nextLevel(): void {
    const nextIndex = (this.currentIndex + 1) % this.levels.length;
    this.loadLevel(nextIndex);
  }

  /**
   * Reset to first level
   */
  reset(): void {
    this.loadLevel(0);
  }

  /**
   * Get current level data
   */
  get currentLevel(): Level {
    return this.levels[this.currentIndex];
  }

  /**
   * Get current level's floor layout
   */
  get layout(): number[] {
    return this.currentLevel.layout;
  }

  /**
   * Get current level's entity definitions
   */
  get entities(): EntityDef[] {
    return this.currentLevel.entities;
  }

  /**
   * Get current level number (1-based for display)
   */
  get levelNumber(): number {
    return this.currentLevel.id;
  }

  /**
   * Get total number of levels
   */
  get totalLevels(): number {
    return this.levels.length;
  }

  // ============ Floor Collision Queries ============

  /**
   * Check if player is over a pit at their current position
   * @param playerX Player's X position
   * @param playerWidth Player's width
   */
  isPlayerOverPit(playerX: number, playerWidth: number): boolean {
    return isOverPit(this.layout, playerX, playerWidth);
  }

  /**
   * Check if player has solid ground beneath them
   * @param playerX Player's X position
   * @param playerWidth Player's width
   */
  isPlayerOnSolidGround(playerX: number, playerWidth: number): boolean {
    return isOnSolidGround(this.layout, playerX, playerWidth);
  }

  /**
   * Check floor collision and return result
   * Used for landing logic - determines if player should land or fall through
   * @param playerX Player's X position
   * @param playerWidth Player's width
   * @param playerBottom Player's Y + height (feet position)
   */
  checkFloorCollision(
    playerX: number,
    playerWidth: number,
    playerBottom: number
  ): { canLand: boolean; overPit: boolean } {
    // Only check when at or below ground level
    if (playerBottom < SCREEN.GROUND_Y) {
      return { canLand: false, overPit: false };
    }

    const overPit = this.isPlayerOverPit(playerX, playerWidth);

    return {
      canLand: !overPit,
      overPit: overPit
    };
  }

  // ============ Level Completion ============

  /**
   * Check if player has reached the right edge (level complete)
   * @param playerX Player's X position
   * @param playerWidth Player's width
   */
  isLevelComplete(playerX: number, playerWidth: number): boolean {
    return playerX + playerWidth >= SCREEN.GAME_WIDTH;
  }

  // ============ Level Reload/Utility ============

  /**
   * Reload current level (for death reset)
   * Keeps the same level index, refreshes entity state
   * Hook for Phase 6+ when entities need state reset on death
   */
  reloadCurrentLevel(): void {
    // Just log for now - level data doesn't change
    // This hook exists for future entity state reset
    console.log(`Reloading level ${this.currentLevel.id}: ${this.currentLevel.name}`);
  }

  /**
   * Get the next level's name (for transition display)
   * Returns current level name if at last level (will wrap)
   */
  getNextLevelName(): string {
    const nextIndex = (this.currentIndex + 1) % this.levels.length;
    return this.levels[nextIndex].name;
  }
}
