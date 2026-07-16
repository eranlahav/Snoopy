/**
 * StaticBlock - Solid, landable, non-lethal block
 *
 * Used for the tall green wall + top ledge in Level 7 and the
 * blue pedestal platform in Level 15 (per video frames).
 * Player can stand on top; walking into the side blocks movement.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { C64_COLORS } from '../constants';

export class StaticBlock extends DynamicEntity {
  readonly color: string;
  readonly stem: boolean;  // Pedestal: draw a thin stem below the block

  constructor(def: EntityDef) {
    super(def.x, def.y ?? 0, def.width ?? 32, def.height ?? 16);
    this.color = def.color ?? C64_COLORS.FLOOR;
    this.stem = def.stem ?? false;
  }

  update(_dt: number): void {
    // Static - no movement
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = this.color;
    ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.width, this.height);

    if (this.stem) {
      // Thin stem from block underside to the bottom of the screen
      const stemWidth = 4;
      const stemX = Math.floor(this.x + this.width / 2 - stemWidth / 2);
      ctx.fillStyle = C64_COLORS.GREY;
      ctx.fillRect(stemX, Math.floor(this.y + this.height), stemWidth, 200);
    }
  }

  isLethal(): boolean {
    return false;
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
  }
}
