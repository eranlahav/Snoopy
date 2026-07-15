/**
 * MovingPlatform - Platform that moves and carries the player
 *
 * Levels 6 and 8 feature these. Key mechanic: player must inherit
 * platform velocity when standing on it, or they'll slide off.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, TIMING } from '../constants';

export class MovingPlatform extends DynamicEntity {
  private startX: number;
  private startY: number;
  private endX: number;
  private endY: number;
  private speed: number;
  private direction: 'horizontal' | 'vertical';
  private movingForward: boolean = true;  // true = toward end, false = toward start

  // Track current velocity for player inheritance
  private _velocityX: number = 0;
  private _velocityY: number = 0;

  constructor(def: EntityDef) {
    const width = def.width ?? 48;   // Default log/platform width
    const height = def.height ?? 10; // Platform height
    const x = def.x;
    const y = def.y ?? SCREEN.GROUND_Y - 40;  // Default above ground

    super(x, y, width, height);

    this.direction = def.direction ?? 'horizontal';
    this.speed = def.speed ?? 2;

    // Set movement range
    if (this.direction === 'horizontal') {
      this.startX = def.startX ?? 0;
      this.endX = def.endX ?? SCREEN.GAME_WIDTH - width;
      this.startY = y;
      this.endY = y;
    } else {
      this.startX = x;
      this.endX = x;
      this.startY = def.startY ?? SCREEN.GROUND_Y - height;
      this.endY = def.endY ?? SCREEN.TOP_BAR_HEIGHT + 20;
    }
  }

  update(dt: number): void {
    // Store previous position for velocity calculation
    const prevX = this.x;
    const prevY = this.y;

    // dt scaling lets the loop speed multiplier accelerate platforms
    const step = this.speed * (dt / TIMING.PHYSICS_DT);

    if (this.direction === 'horizontal') {
      // Horizontal movement
      if (this.movingForward) {
        this.x += step;
        if (this.x >= this.endX) {
          this.x = this.endX;
          this.movingForward = false;
        }
      } else {
        this.x -= step;
        if (this.x <= this.startX) {
          this.x = this.startX;
          this.movingForward = true;
        }
      }
    } else {
      // Vertical movement
      if (this.movingForward) {
        this.y -= step;  // Forward = up (toward end, which is lower Y)
        if (this.y <= this.endY) {
          this.y = this.endY;
          this.movingForward = false;
        }
      } else {
        this.y += step;  // Backward = down
        if (this.y >= this.startY) {
          this.y = this.startY;
          this.movingForward = true;
        }
      }
    }

    // Calculate velocity (for player inheritance)
    this._velocityX = this.x - prevX;
    this._velocityY = this.y - prevY;
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Simple brown/tan platform (log-like)
    ctx.fillStyle = '#8B4513';  // SaddleBrown (wood color)
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      this.height
    );

    // Darker top edge for depth
    ctx.fillStyle = '#654321';  // Darker brown
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      2
    );
  }

  isLethal(): boolean {
    return false;  // Platform, not hazard - player can stand on it
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.movingForward = true;
    this._velocityX = 0;
    this._velocityY = 0;
  }

  /**
   * Get current X velocity (for player inheritance)
   */
  getVelocityX(): number {
    return this._velocityX;
  }

  /**
   * Get current Y velocity (for player inheritance)
   */
  getVelocityY(): number {
    return this._velocityY;
  }
}
