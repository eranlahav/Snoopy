/**
 * MovingBlock - Lethal rectangle sliding horizontally (ping-pong)
 *
 * Level 11 "IT'S EASY": wide orange slab sliding near the ceiling.
 * Level 14 "CATCH IT": grey rock patrolling along the top.
 * (Both per video frames.)
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { C64_COLORS, TIMING } from '../constants';

export class MovingBlock extends DynamicEntity {
  private startX: number;
  private endX: number;
  private speed: number;
  private direction: 1 | -1 = 1;
  private readonly color: string;

  constructor(def: EntityDef) {
    super(def.x, def.y ?? 24, def.width ?? 32, def.height ?? 16);
    this.startX = def.startX ?? def.x;
    this.endX = def.endX ?? def.x + 100;
    this.speed = def.speed ?? 1.5;
    this.color = def.color ?? C64_COLORS.ORANGE;
  }

  update(dt: number): void {
    // dt scaling lets the loop speed multiplier accelerate the block
    const frames = dt / TIMING.PHYSICS_DT;
    this.x += this.speed * this.direction * frames;

    if (this.x >= this.endX) {
      this.x = this.endX;
      this.direction = -1;
    } else if (this.x <= this.startX) {
      this.x = this.startX;
      this.direction = 1;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this.color;
    ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.width, this.height);
  }

  isLethal(): boolean {
    return true;
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.direction = 1;
  }
}
