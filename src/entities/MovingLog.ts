/**
 * MovingLog - Frogger-style ground hazard
 *
 * Level 6 "IT'S POSSIBLE SNOOPY" features these.
 * Horizontal rectangles slide right-to-left along the floor;
 * the player must jump over them against the flow of traffic.
 * Wraps back to the right edge after leaving the screen.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, C64_COLORS, TIMING } from '../constants';

const DEFAULT_WIDTH = 40;
const DEFAULT_HEIGHT = 12;

export class MovingLog extends DynamicEntity {
  private speed: number;

  constructor(def: EntityDef) {
    const width = def.width ?? DEFAULT_WIDTH;
    const height = def.height ?? DEFAULT_HEIGHT;
    // Logs slide along the floor
    const y = def.y ?? (SCREEN.GROUND_Y - height);

    super(def.x, y, width, height);
    this.speed = def.speed ?? 2;
  }

  update(dt: number): void {
    // dt scaling lets the loop speed multiplier accelerate logs
    const frames = dt / TIMING.PHYSICS_DT;
    this.x -= this.speed * frames;  // Always right-to-left

    // Wrap: re-enter from the right once fully off the left edge
    if (this.x + this.width < 0) {
      this.x = SCREEN.GAME_WIDTH;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Flat brown log (single C64 color, angular shape like the original)
    ctx.fillStyle = C64_COLORS.BROWN;
    ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.width, this.height);
  }

  isLethal(): boolean {
    return true;  // Touching a log kills
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
  }
}
