/**
 * ShapeShifter - Teleporting black line hazard
 *
 * Level 18 "ANOTHER LEVEL" (per video frames): abstract black line
 * segments (bars and corner brackets) that periodically jump to a
 * new random position and shape in mid-air. Lethal on contact.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { C64_COLORS } from '../constants';

type Shape = 'hbar' | 'vbar' | 'cornerTL' | 'cornerBR';

const SHAPES: Shape[] = ['hbar', 'vbar', 'cornerTL', 'cornerBR'];
const BAR_LENGTH = 24;
const BAR_THICKNESS = 4;

export class ShapeShifter extends DynamicEntity {
  private timer = 0;
  private interval: number;
  private shape: Shape = 'hbar';
  // Band in which the hazard teleports
  private bandX: number;
  private bandWidth: number;
  private bandY: number;
  private bandHeight: number;

  constructor(def: EntityDef) {
    super(def.x, def.y ?? 60, BAR_LENGTH, BAR_LENGTH);
    this.interval = def.interval ?? 800;
    this.bandX = def.startX ?? 50;
    this.bandWidth = (def.endX ?? 270) - this.bandX;
    this.bandY = def.startY ?? 40;
    this.bandHeight = (def.endY ?? 130) - this.bandY;
    this.teleport();
  }

  private teleport(): void {
    this.shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    this.x = this.bandX + Math.random() * this.bandWidth;
    this.y = this.bandY + Math.random() * this.bandHeight;

    // Bounding box per shape (used for collision)
    if (this.shape === 'hbar') {
      this.width = BAR_LENGTH;
      this.height = BAR_THICKNESS;
    } else if (this.shape === 'vbar') {
      this.width = BAR_THICKNESS;
      this.height = BAR_LENGTH;
    } else {
      this.width = BAR_LENGTH;
      this.height = BAR_LENGTH;
    }
  }

  update(dt: number): void {
    this.timer += dt;
    if (this.timer >= this.interval) {
      this.timer = 0;
      this.teleport();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64_COLORS.HAZARD;
    const x = Math.floor(this.x);
    const y = Math.floor(this.y);

    switch (this.shape) {
      case 'hbar':
        ctx.fillRect(x, y, BAR_LENGTH, BAR_THICKNESS);
        break;
      case 'vbar':
        ctx.fillRect(x, y, BAR_THICKNESS, BAR_LENGTH);
        break;
      case 'cornerTL':
        // ⌐ shape: horizontal top + vertical left
        ctx.fillRect(x, y, BAR_LENGTH, BAR_THICKNESS);
        ctx.fillRect(x, y, BAR_THICKNESS, BAR_LENGTH);
        break;
      case 'cornerBR':
        // ⌐ rotated: horizontal bottom + vertical right
        ctx.fillRect(x, y + BAR_LENGTH - BAR_THICKNESS, BAR_LENGTH, BAR_THICKNESS);
        ctx.fillRect(x + BAR_LENGTH - BAR_THICKNESS, y, BAR_THICKNESS, BAR_LENGTH);
        break;
    }
  }

  isLethal(): boolean {
    return true;
  }

  reset(): void {
    this.timer = 0;
    this.teleport();
  }
}
