/**
 * LevelManager - Level loading and state management
 *
 * Handles level transitions, exposes current level data,
 * and provides floor collision queries.
 */

import { Level, EntityDef, DynamicEntityType } from '../types';
import { LEVELS } from '../data/levels';
import { SCREEN } from '../constants';
import { isOverPit, isOnSolidGround } from './CollisionSystem';
import { DynamicEntity } from '../entities/DynamicEntity';
import { MovingSpike } from '../entities/MovingSpike';
import { MovingPlatform } from '../entities/MovingPlatform';
import { Elevator } from '../entities/Elevator';
import { LaserBeam } from '../entities/LaserBeam';
import { MovingGate } from '../entities/MovingGate';
import { FallingObject } from '../entities/FallingObject';
import { InvisibleHazard } from '../entities/InvisibleHazard';
import { FallingSkullSpawner } from '../entities/FallingSkullSpawner';
import { MovingLog } from '../entities/MovingLog';
import { MovingBar } from '../entities/MovingBar';

export class LevelManager {
  private levels: Level[];
  private currentIndex: number = 0;
  private dynamicEntities: DynamicEntity[] = [];

  constructor() {
    this.levels = LEVELS;
  }

  // ============ Dynamic Entity Factory ============

  /**
   * Create dynamic entity instances from entity definitions
   * @param entities Entity definitions from level data
   */
  private createDynamicEntities(entities: EntityDef[]): DynamicEntity[] {
    const dynamicTypes: DynamicEntityType[] = [
      'MOVING_SPIKE', 'ELEVATOR', 'LASER_BEAM',
      'MOVING_PLATFORM', 'FALLING_OBJECT', 'MOVING_GATE',
      'INVISIBLE_HAZARD', 'FALLING_SKULL', 'MOVING_LOG',
      'MOVING_BAR'
    ];

    return entities
      .filter(def => dynamicTypes.includes(def.type as DynamicEntityType))
      .map(def => {
        switch (def.type) {
          case 'MOVING_SPIKE':
            return new MovingSpike(def);
          case 'MOVING_PLATFORM':
            return new MovingPlatform(def);
          case 'ELEVATOR':
            return new Elevator(def);
          case 'LASER_BEAM':
            return new LaserBeam(def);
          case 'MOVING_GATE':
            return new MovingGate(def);
          case 'FALLING_OBJECT':
            return new FallingObject(def);
          case 'INVISIBLE_HAZARD':
            return new InvisibleHazard(def);
          case 'FALLING_SKULL':
            return new FallingSkullSpawner(def);
          case 'MOVING_LOG':
            return new MovingLog(def);
          case 'MOVING_BAR':
            return new MovingBar(def);
          default:
            throw new Error(`Unknown dynamic entity type: ${def.type}`);
        }
      });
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

    // Create dynamic entities for this level
    this.dynamicEntities = this.createDynamicEntities(this.currentLevel.entities);

    console.log(`Loaded level ${this.currentLevel.id}: ${this.currentLevel.name}`);
    console.log(`  Dynamic entities: ${this.dynamicEntities.length}`);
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

  // ============ Dynamic Entity Management ============

  /**
   * Update all dynamic entities
   * @param dt Delta time in milliseconds
   */
  updateEntities(dt: number): void {
    for (const entity of this.dynamicEntities) {
      entity.update(dt);
    }
  }

  /**
   * Get all dynamic entities for collision and rendering
   */
  getDynamicEntities(): DynamicEntity[] {
    return this.dynamicEntities;
  }

  // ============ Level Reload/Utility ============

  /**
   * Reload current level (for death reset)
   * Keeps the same level index, resets all entity states
   */
  reloadCurrentLevel(): void {
    // Reset all dynamic entities to initial state
    for (const entity of this.dynamicEntities) {
      entity.reset();
    }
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
