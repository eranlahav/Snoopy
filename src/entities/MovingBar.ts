/**
 * MovingBar - Piston-like ceiling bar that slides up and down
 *
 * Level 4 "GOOD LUCK SNOOPY": blue bars hang from the ceiling and
 * pump downward into the walkway (static bars hang above head height
 * and never threaten the player). Lethal on contact; the player times
 * a walk underneath while the bar is raised.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, TIMING } from '../constants';
import { renderHangingBar } from '../sprites/SpriteRenderer';

const BAR_WIDTH = 8;
const BAR_HEIGHT = 40;
const DEFAULT_SPEED = 1;

// Default extended position: bar top drops to the player's head line
// (player top = GROUND_Y - 64), so the bar body blocks the walkway
const DEFAULT_Y_BOTTOM = SCREEN.GROUND_Y - 64;

export class MovingBar extends DynamicEntity {
  private yTop: number;     // Raised position (safe to walk under)
  private yBottom: number;  // Extended position (blocks the walkway)
  private speed: number;
  private direction: 1 | -1;  // 1 = extending down, -1 = retracting up
  private readonly initialDirection: 1 | -1;

  constructor(def: EntityDef) {
    const yTop = def.startY ?? SCREEN.TOP_BAR_HEIGHT;
    const yBottom = def.endY ?? DEFAULT_Y_BOTTOM;
    const y = def.y ?? yTop;

    super(def.x, y, BAR_WIDTH, BAR_HEIGHT);

    this.yTop = yTop;
    this.yBottom = yBottom;
    this.speed = def.speed ?? DEFAULT_SPEED;
    // Start moving toward the far end of the stroke
    this.direction = y >= yBottom ? -1 : 1;
    this.initialDirection = this.direction;
  }

  update(dt: number): void {
    // dt scaling lets the loop speed multiplier accelerate the bars
    const step = this.speed * (dt / TIMING.PHYSICS_DT);
    this.y += step * this.direction;

    if (this.y >= this.yBottom) {
      this.y = this.yBottom;
      this.direction = -1;
    } else if (this.y <= this.yTop) {
      this.y = this.yTop;
      this.direction = 1;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    renderHangingBar(ctx, Math.floor(this.x), Math.floor(this.y), this.width, this.height);
    // Fixed sleeve at the ceiling that the bar slides out of
    renderHangingBar(ctx, Math.floor(this.x), SCREEN.TOP_BAR_HEIGHT, this.width, 8);
  }

  isLethal(): boolean {
    return true;
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.direction = this.initialDirection;
  }
}
