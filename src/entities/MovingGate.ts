/**
 * MovingGate - Sliding vertical blocker
 *
 * Level 11 "IT'S EASY" features this.
 * Slides up and down to open/close a path.
 * Acts as a solid obstacle (blocks player, doesn't kill).
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, C64_COLORS, TIMING } from '../constants';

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

  update(dt: number): void {
    // dt scaling lets the loop speed multiplier accelerate the gate
    const step = this.speed * (dt / TIMING.PHYSICS_DT);
    if (this.movingUp) {
      this.y -= step;
      if (this.y <= this.endY) {
        this.y = this.endY;
        this.movingUp = false;
      }
    } else {
      this.y += step;
      if (this.y >= this.startY) {
        this.y = this.startY;
        this.movingUp = true;
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Original: large ORANGE box (single flat C64 color)
    ctx.fillStyle = C64_COLORS.ORANGE;
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      this.height
    );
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
