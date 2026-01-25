/**
 * MovingSpike - Ping-pong moving hazard
 *
 * Level 4 "GOOD LUCK SNOOPY" features this hazard.
 * Moves horizontally between startX and endX, reversing at boundaries.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN } from '../constants';
import { getHazardSprite, renderSprite } from '../sprites/SpriteRenderer';
import { HAZARD_CONFIG } from '../sprites/HazardSprites';

export class MovingSpike extends DynamicEntity {
  private startX: number;
  private endX: number;
  private speed: number;
  private direction: 1 | -1 = 1;  // 1 = right, -1 = left
  private initialDirection: 1 | -1 = 1;

  constructor(def: EntityDef) {
    // Spike dimensions from HAZARD_CONFIG
    const width = HAZARD_CONFIG.spike.width;
    const height = HAZARD_CONFIG.spike.height;
    const y = def.y ?? (SCREEN.GROUND_Y - height);

    super(def.x, y, width, height);

    this.startX = def.startX ?? def.x;
    this.endX = def.endX ?? def.x + 100;  // Default 100px range
    this.speed = def.speed ?? 1.5;  // Default speed

    // Determine initial direction based on position
    if (def.x <= this.startX) {
      this.direction = 1;
    } else if (def.x >= this.endX) {
      this.direction = -1;
    }
    this.initialDirection = this.direction;
  }

  update(_dt: number): void {
    // Move in current direction (speed is per-frame, not per-ms for C64 feel)
    this.x += this.speed * this.direction;

    // Reverse at boundaries
    if (this.x >= this.endX) {
      this.x = this.endX;
      this.direction = -1;
    } else if (this.x <= this.startX) {
      this.x = this.startX;
      this.direction = 1;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Use existing spike sprite from HazardSprites
    const sprite = getHazardSprite('SPIKE');
    if (sprite) {
      renderSprite(ctx, sprite, Math.floor(this.x), Math.floor(this.y), false);
    }
  }

  isLethal(): boolean {
    return true;  // Always kills on contact
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.direction = this.initialDirection;
  }
}
