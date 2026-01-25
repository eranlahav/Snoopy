/**
 * DynamicEntity - Abstract base class for moving/animated entities
 *
 * All Phase 6 entities (MovingSpike, Elevator, Laser, Platform,
 * FallingObject, MovingGate) extend this class.
 */

import { Bounds } from '../systems/CollisionSystem';

export abstract class DynamicEntity {
  x: number;
  y: number;
  width: number;
  height: number;

  // Store initial state for reset
  protected initialX: number;
  protected initialY: number;

  constructor(x: number, y: number, width: number, height: number) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.initialX = x;
    this.initialY = y;
  }

  /**
   * Update entity state each frame
   * @param dt Delta time in milliseconds
   */
  abstract update(dt: number): void;

  /**
   * Render the entity
   * @param ctx Canvas rendering context
   */
  abstract render(ctx: CanvasRenderingContext2D): void;

  /**
   * Whether collision with this entity kills the player
   */
  abstract isLethal(): boolean;

  /**
   * Reset entity to initial state (for level reload on death)
   */
  abstract reset(): void;

  /**
   * Get bounding box for collision detection
   */
  getBounds(): Bounds {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }
}
