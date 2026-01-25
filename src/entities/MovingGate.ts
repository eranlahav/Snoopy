/**
 * MovingGate - Sliding vertical blocker
 *
 * Level 11 "IT'S EASY" features this.
 * Slides up and down to open/close a path.
 * Acts as a solid obstacle (blocks player, doesn't kill).
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN } from '../constants';

export class MovingGate extends DynamicEntity {
  private startY: number;   // Closed position (down)
  private endY: number;     // Open position (up)
  private speed: number;
  private movingUp: boolean = true;

  constructor(def: EntityDef) {
    const width = def.width ?? 16;
    const height = def.height ?? 80;
    const x = def.x;
    const y = def.y ?? def.startY ?? SCREEN.GROUND_Y - height;

    super(x, y, width, height);

    this.startY = def.startY ?? SCREEN.GROUND_Y - height;  // Closed (blocking)
    this.endY = def.endY ?? SCREEN.TOP_BAR_HEIGHT;         // Open (raised)
    this.speed = def.speed ?? 1;
  }

  update(_dt: number): void {
    if (this.movingUp) {
      this.y -= this.speed;
      if (this.y <= this.endY) {
        this.y = this.endY;
        this.movingUp = false;
      }
    } else {
      this.y += this.speed;
      if (this.y >= this.startY) {
        this.y = this.startY;
        this.movingUp = true;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Metal/iron gate appearance
    ctx.fillStyle = '#4A4A4A';  // Dark gray
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      this.height
    );

    // Vertical bars pattern
    ctx.fillStyle = '#2A2A2A';  // Darker gray
    for (let i = 4; i < this.width; i += 6) {
      ctx.fillRect(
        Math.floor(this.x) + i,
        Math.floor(this.y),
        2,
        this.height
      );
    }
  }

  isLethal(): boolean {
    // Gate blocks but doesn't kill
    // Collision handled differently - pushes player
    return false;
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.movingUp = true;
  }

  /**
   * Check if gate is blocking path (at or near closed position)
   */
  isBlocking(): boolean {
    return this.y > this.endY + 20;  // Threshold for "blocking"
  }
}
